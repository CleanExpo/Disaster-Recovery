import { randomUUID } from 'node:crypto';
import { after, NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { calculateLeadScore, getLeadPriority, assignLeadToTeam, getResponseTime } from '@/lib/lead-scoring';
import { sendEmail, emailTemplates } from '@/lib/email';
import { encrypt, isConfigured } from '@/lib/encryption';
import { rateLimit } from '@/lib/rate-limit';
import { requestLogger, captureException } from '@/lib/observability';
import { logComplianceEvent } from '@/lib/compliance/events';
import { isCalendarDay, momentIn } from '@/lib/local-time';
import { phoneSchema } from '@/lib/validation/phone';
import { pleaseCheck } from '@/lib/validation/please-check';

// The form's choice for "as soon as possible" instead of a clock time.
const AS_SOON_AS_POSSIBLE = 'Emergency';

// The ranges the form offers, and the top of each one.
const ESTIMATES = {
  '0-5000': 5000,
  '5000-10000': 10000,
  '10000-25000': 25000,
  '25000-50000': 50000,
  '50000+': 50000,
} as const;
const estimates = Object.keys(ESTIMATES) as [keyof typeof ESTIMATES, ...(keyof typeof ESTIMATES)[]];

const DATE_AND_TIME = 'Please check the date and time. That time does not exist at the property.';
const ONE_DAY = 24 * 60 * 60 * 1000;

const bookingSchema = z.object({
  // Service Details
  serviceType: z.enum(['water', 'fire', 'mould', 'storm', 'flood', 'structural', 'biohazard', 'other']),
  urgency: z.enum(['emergency', 'urgent', 'routine', 'planning']),
  propertyType: z.enum(['residential', 'commercial', 'industrial']),
  estimatedDamage: z.enum(estimates).optional(),

  // Schedule
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^(\d{2}:\d{2}|Emergency)$/),

  // Contact Information
  firstName: z.string().trim().min(1).max(100),
  // Some people have one name.
  lastName: z.string().max(100).optional(),
  company: z.string().max(200).optional(),
  email: z.string().email('Invalid email address'),
  phone: phoneSchema,
  preferredContact: z.enum(['phone', 'email', 'sms', 'both']),

  // Address
  streetAddress: z.string().trim().min(5, 'Street address is required'),
  suburb: z.string().trim().min(2, 'Suburb is required'),
  state: z.enum(['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT', 'NZ']),
  postcode: z.string().regex(/^\d{4}$/, 'Invalid postcode'),

  // Additional Information
  hasInsurance: z.boolean(),
  insuranceProvider: z.string().optional(),
  claimNumber: z.string().optional(),
  additionalNotes: z.string().optional(),
  photos: z.array(z.string()).optional(),
  accessInstructions: z.string().optional(),
});
type BookingInput = z.infer<typeof bookingSchema>;

// Map urgency level to Booking.emergencyResponseLevel
function mapUrgencyToResponseLevel(urgency: string): string {
  switch (urgency) {
    case 'emergency': return 'EMERGENCY';
    case 'urgent': return 'URGENT';
    default: return 'STANDARD';
  }
}

const fullName = (data: BookingInput) => [data.firstName, data.lastName].filter(Boolean).join(' ');

// Build a description from form fields that have no direct Booking column
function buildDescription(data: BookingInput): string {
  const day = data.date.split('-').reverse().join('/');
  const parts = [
    `Service: ${data.serviceType}`,
    `Property: ${data.propertyType}`,
    `Contact: ${fullName(data)}${data.company ? `, ${data.company}` : ''}`,
    `Phone: ${data.phone}`,
    `Email: ${data.email}`,
    `Preferred contact: ${data.preferredContact}`,
    data.time === AS_SOON_AS_POSSIBLE
      ? `Asked for: ${day}, as soon as possible`
      : `Asked for: ${day}, ${data.time} local time`,
  ];
  if (data.estimatedDamage) parts.push(`Estimated damage: ${data.estimatedDamage}`);
  if (data.hasInsurance) {
    parts.push(`Insurance: Yes`);
    if (data.insuranceProvider) parts.push(`Provider: ${data.insuranceProvider}`);
    if (data.claimNumber) parts.push(`Claim #: ${data.claimNumber}`);
  }
  if (data.additionalNotes) {
    parts.push(`Notes: ${data.additionalNotes}`);
  }
  return parts.join('\n');
}

export async function POST(request: NextRequest) {
  const log = requestLogger(request, { route: '/api/bookings/create' });
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown';

  const limit = await rateLimit(ip, 'bookings-create');
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: { 'Retry-After': String(limit.retryAfter ?? 60) },
      },
    );
  }

  try {
    const body = await request.json();

    // Validate the request body
    const validatedData = bookingSchema.parse(body);
    const { state, date, time } = validatedData;
    const asap = time === AS_SOON_AS_POSSIBLE;

    // The time asked for, on the clock where the property is. None for "as soon as possible".
    const scheduledDate = asap ? null : momentIn(state, date, time);
    if (asap ? !isCalendarDay(date) : !scheduledDate) {
      return NextResponse.json({ success: false, message: DATE_AND_TIME }, { status: 400 });
    }
    // "As soon as possible" gets a day's grace: today in Perth is already yesterday in Auckland.
    const latest = scheduledDate?.getTime() ?? Date.parse(`${date}T23:59:59Z`) + ONE_DAY;
    if (latest < Date.now()) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Your booking was not sent, because that time has already passed at the property. Please go back and choose a later time.',
        },
        { status: 400 },
      );
    }

    const estimatedCost = validatedData.estimatedDamage ? ESTIMATES[validatedData.estimatedDamage] : 0;

    // Calculate lead score
    const leadScore = calculateLeadScore({
      urgency: validatedData.urgency,
      serviceType: validatedData.serviceType,
      propertyType: validatedData.propertyType,
      hasInsurance: validatedData.hasInsurance,
      contactMethod: 'form',
      estimatedValue: estimatedCost,
    });

    const priority = getLeadPriority(leadScore);
    const assignment = assignLeadToTeam(leadScore, validatedData.serviceType);
    const responseTime = getResponseTime(leadScore);

    // Two bookings can arrive in the same instant, so the time alone is not unique.
    const bookingRef = `DRA-${state}-${Date.now().toString(36)}${randomUUID().slice(0, 4)}`.toUpperCase();

    // DR-390 / DR-491: Block booking creation in production if ENCRYPTION_SECRET is not set.
    // ENCRYPTION_SECRET is configured in Vercel Production (see DR-491). Dev environments
    // are permitted to run without encryption for local iteration — isConfigured() returns
    // false in that case and the NODE_ENV guard below lets dev proceed with the console.warn
    // emitted by src/lib/encryption.ts.
    if (!isConfigured() && process.env.NODE_ENV !== 'development') {
      log.error('ENCRYPTION_SECRET is not configured; booking creation blocked in non-dev', { ref: 'DR-390' });
      return NextResponse.json({
        success: false,
        message: 'Your booking was not saved. Please try again later, or lodge a claim online.',
      }, { status: 500 });
    }

    // DR-390: Encrypt access instructions before storing in internalNotes.
    // The encrypted blob is stored as "Access instructions (encrypted): <blob>" so
    // it is clearly marked and can be decrypted by authorised staff/contractors.
    let encryptedAccessNote = '';
    if (validatedData.accessInstructions) {
      const encryptedBlob = await encrypt(validatedData.accessInstructions);
      encryptedAccessNote = `Access instructions (encrypted): ${encryptedBlob}`;
    }

    // Build internal notes (access instructions + lead scoring metadata)
    const internalNoteParts: string[] = [];
    if (encryptedAccessNote) {
      internalNoteParts.push(encryptedAccessNote);
    }
    internalNoteParts.push(`Lead score: ${leadScore}`);
    internalNoteParts.push(`Priority: ${priority}`);
    internalNoteParts.push(`Assigned team: ${assignment.team}`);
    internalNoteParts.push(`Response time: ${responseTime} minutes`);
    internalNoteParts.push(`Booking reference: ${bookingRef}`);

    // Create real Booking record in database
    const booking = await prisma.booking.create({
      data: {
        clientId: `${validatedData.email}`,
        australianServiceType: validatedData.serviceType,
        description: buildDescription(validatedData),
        estimatedDamagePhotosCount: validatedData.photos?.length ?? 0,
        servicePostcode: validatedData.postcode,
        serviceState: validatedData.state,
        serviceSuburb: validatedData.suburb,
        streetAddress: validatedData.streetAddress,
        // Only a contractor who agrees to the time can confirm it. How urgent it is has its own column.
        status: 'PENDING',
        emergencyResponseLevel: mapUrgencyToResponseLevel(validatedData.urgency),
        scheduledDate: scheduledDate,
        estimatedCostAUD: estimatedCost,
        notes: validatedData.additionalNotes ?? null,
        internalNotes: internalNoteParts.join('\n'),
        clientNotes: validatedData.additionalNotes ?? null,
        damagePhotos: validatedData.photos ?? [],
      },
    });

    log.info('booking created', { bookingRef, bookingId: booking.id, serviceType: validatedData.serviceType, urgency: validatedData.urgency });

    await logComplianceEvent({
      eventType: 'booking_created',
      correlationId: booking.id,
      correlationType: 'claim',
      entityType: 'customer',
      entityIdentifier: validatedData.email,
      metadata: {
        booking_ref: bookingRef,
        service_type: validatedData.serviceType,
        urgency: validatedData.urgency,
        priority,
        request_id: log.requestId,
      },
    });

    // Send notification email to team
    const leadData = {
      id: bookingRef,
      fullName: fullName(validatedData),
      email: validatedData.email,
      phone: validatedData.phone,
      serviceType: validatedData.serviceType,
      urgencyLevel: validatedData.urgency,
      propertyType: validatedData.propertyType,
      suburb: validatedData.suburb,
      state: validatedData.state,
      postcode: validatedData.postcode,
      hasInsurance: validatedData.hasInsurance,
      leadScore,
      leadValue: Math.round(leadScore * 10),
      description: validatedData.additionalNotes || 'Booking via online form',
      address: `${validatedData.streetAddress}, ${validatedData.suburb}, ${validatedData.state} ${validatedData.postcode}`,
      createdAt: booking.createdAt.toISOString(),
    };

    // After the reply, but still inside this request: a function that has replied can be frozen before a send that was
    // only started is finished. sendEmail reports its own failures.
    after(() => Promise.all([
      sendEmail('bookings@disasterrecovery.com.au', emailTemplates.leadNotification(leadData)),
      sendEmail(validatedData.email, emailTemplates.leadConfirmation(leadData)),
    ]));

    // Return success response (same structure the frontend expects)
    return NextResponse.json({
      success: true,
      message: 'Booking request received. A contractor will be in touch to confirm the time.',
      booking: {
        reference: bookingRef,
        status: 'pending_confirmation',
        priority,
        assignedTeam: assignment.team,
      },
    }, { status: 201 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      log.warn('booking validation failed', { issues: error.errors.length });
      return NextResponse.json({
        success: false,
        message: pleaseCheck(error),
        errors: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      }, { status: 400 });
    }

    log.error('booking create failed', { error: error instanceof Error ? error.message : String(error) });
    captureException(error, { tags: { route: '/api/bookings/create' }, extra: { requestId: log.requestId } });

    return NextResponse.json({
      success: false,
      message: 'Your booking was not saved. Your answers are still here, so please try again.',
    }, { status: 500 });
  }
}
