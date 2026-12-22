import { after, NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { calculateLeadScore, getLeadPriority, assignLeadToTeam } from '@/lib/lead-scoring';
import { sendEmail, emailTemplates } from '@/lib/email';
import { rateLimit } from '@/lib/rate-limit';
import { requestLogger, captureException } from '@/lib/observability';
import { logComplianceEvent } from '@/lib/compliance/events';
import { phoneSchema } from '@/lib/validation/phone';
import { pleaseCheck } from '@/lib/validation/please-check';
import { mayBeSaved, unconfirmed } from '@/lib/validation/receipt';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: phoneSchema,
  service: z.enum(['water', 'fire', 'mould', 'storm', 'flood', 'biohazard', 'other']),
  urgency: z.enum(['emergency', 'urgent', 'standard', 'quote', 'planning', 'routine']),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
  propertyType: z.enum(['residential', 'commercial', 'industrial']).optional(),
  hasInsurance: z.boolean().optional(),
  preferredContact: z.enum(['phone', 'email', 'both']).optional() });

// The form's own words for the two less urgent choices, as lead scoring knows them.
const SCORED_AS = { standard: 'routine', quote: 'planning' } as const;

export async function POST(request: NextRequest) {
  const log = requestLogger(request, { route: '/api/contact/submit' });
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown';

  const limit = await rateLimit(ip, 'contact-submit');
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
    const validatedData = contactSchema.parse(body);
    
    // Calculate lead score
    const leadScore = calculateLeadScore({
      urgency:
        validatedData.urgency === 'standard' || validatedData.urgency === 'quote'
          ? SCORED_AS[validatedData.urgency]
          : validatedData.urgency,
      serviceType: validatedData.service,
      propertyType: validatedData.propertyType,
      hasInsurance: validatedData.hasInsurance,
      contactMethod: 'form' });
    
    const priority = getLeadPriority(leadScore);
    const assignment = assignLeadToTeam(leadScore, validatedData.service);

    // Save enquiry to database
    const enquiry = await prisma.enquiry.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
        message: validatedData.message,
        source: 'contact_form',
        metadata: JSON.stringify({
          service: validatedData.service,
          urgency: validatedData.urgency,
          propertyType: validatedData.propertyType,
          hasInsurance: validatedData.hasInsurance,
          preferredContact: validatedData.preferredContact,
          leadScore,
          priority,
          assignment,
        }),
      },
    });

    const submissionId = enquiry.id;

    log.info('contact enquiry received', { enquiryId: submissionId, service: validatedData.service, urgency: validatedData.urgency });

    await logComplianceEvent({
      eventType: 'claim_intake_created',
      correlationId: submissionId,
      correlationType: 'claim',
      entityType: 'customer',
      entityIdentifier: validatedData.email,
      metadata: {
        source: 'contact_form',
        is_enquiry: true,
        service: validatedData.service,
        urgency: validatedData.urgency,
        priority,
        request_id: log.requestId,
      },
    });

    // Send notification email to team
    const notificationEmail = emailTemplates.leadNotification({
      id: submissionId,
      fullName: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      serviceType: validatedData.service,
      urgencyLevel: validatedData.urgency,
      propertyType: validatedData.propertyType,
      hasInsurance: validatedData.hasInsurance,
      leadScore,
      leadValue: Math.round(leadScore * 10),
      description: validatedData.message,
      createdAt: new Date().toISOString() });
    
    // Send confirmation email to customer
    const confirmationEmail = emailTemplates.leadConfirmation({
      id: submissionId,
      fullName: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      serviceType: validatedData.service,
      urgencyLevel: validatedData.urgency });
    
    // After the reply, but still inside this request: a function that has replied can be frozen before a send that was
    // only started is finished. sendEmail reports its own failures.
    after(() => Promise.all([
      sendEmail('team@disasterrecovery.com.au', notificationEmail),
      sendEmail(validatedData.email, confirmationEmail),
    ]));
    
    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Your enquiry has been received successfully',
      submissionId,
      priority }, { status: 200 });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      log.warn('contact validation failed', { issues: error.errors.length });
      return NextResponse.json({
        success: false,
        message: pleaseCheck(error),
        errors: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message })) }, { status: 400 });
    }

    log.error('contact enquiry failed', { error: error instanceof Error ? error.message : String(error) });
    captureException(error, { tags: { route: '/api/contact/submit' }, extra: { requestId: log.requestId } });

    return NextResponse.json({
      success: mayBeSaved(error) ? undefined : false,
      message: mayBeSaved(error)
        ? unconfirmed('request')
        : 'Your request was not saved. Your answers are still here, so please try again.' }, { status: 500 });
  }
}

