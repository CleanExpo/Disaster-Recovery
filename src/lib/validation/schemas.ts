/**
 * Zod schema registry — single source of truth for claim, tracking, and
 * proof-of-work shapes shared across API routes, components, and storage.
 *
 * Prefer importing derived types (`z.infer<typeof schema>`) over declaring
 * parallel TypeScript interfaces. When a shape diverges between contexts
 * (e.g. tracking extends submit with server-assigned fields), extend via
 * `z.object({...}).merge(...)` rather than duplicating the shape.
 */

import { z } from 'zod';
import { isCalendarDay } from '../local-time';
import { phoneSchema } from './phone';

// ----- Claim submission (user-facing intake) -----
//
// FLAT wire shape. This matches what `app/claim/ClaimFormClient.tsx` POSTs
// to `/api/claims/submit` and what the route persists to
// `prisma.insuranceClaimAU`. Keep fields in sync with the route handler.
//
// The nested `client` / `property` / `damage` grouping lives on
// `claimTrackingSchema` below — that is the server-augmented OUTPUT shape
// returned by the GET endpoint and consumed by the track page.

const AU_STATES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA', 'NZ'] as const;

export const claimSubmitSchema = z.object({
  fullName: z.string().min(1).max(200),
  email: z.string().email().max(254),
  phone: phoneSchema.optional(),
  preferredContact: z.string().max(20).optional(),
  propertyAddress: z.string().min(1).max(300),
  propertyType: z.string().max(50).optional(),
  suburb: z.string().min(1).max(100).optional(),
  state: z.enum(AU_STATES).optional(),
  postcode: z
    .string()
    .regex(/^\d{4}$/)
    .optional(),
  damageTypes: z.array(z.string().max(100)).min(1).max(20),
  damageDescription: z.string().min(1).max(5000),
  // The form asks for these, so they have to reach the contractor. An answer left blank arrives as ''.
  damageDate: z
    .string()
    .refine((day) => day === '' || isCalendarDay(day))
    .optional(),
  affectedAreas: z.string().max(2000).optional(),
  hazards: z.array(z.string().max(100)).max(20).optional(),
  urgencyLevel: z.enum(['emergency', 'urgent', 'standard']).default('standard'),
  hasInsurance: z.boolean().optional(),
  // Dollars and cents, as the form's number box gives them.
  excessAmount: z
    .string()
    .regex(/^(\d{1,9}(\.\d{1,2})?)?$/)
    .optional(),
  assessorDetails: z.string().max(1000).optional(),
  authorizePropertyAccess: z.boolean().optional(),
  authorizeInsuranceLiaison: z.boolean().optional(),
  authorizeWorkCommencement: z.boolean().optional(),
  // What the form makes the customer agree to before a claim can be sent.
  privacyCollectionNotice: z.boolean().optional(),
  understandPlatformRole: z.boolean().optional(),
  acceptContractorCommunication: z.boolean().optional(),
  agreeToTerms: z.boolean().optional(),
  policyNumber: z.string().max(100).optional(),
  insuranceCompany: z.string().max(200).optional(),
  insuranceClaimNumber: z.string().max(100).optional(),
  accessInstructions: z.string().max(500).optional(),
  paymentConfirmed: z.boolean().optional(),
  // Homeowner confirms the NRPG contractor quotes a call-out fee that is paid
  // to the contractor, not to Disaster Recovery. Required: a claim without it
  // is refused (see src/lib/claims/callout-fee-notice.ts).
  calloutFeeAcknowledged: z.literal(true, {
    errorMap: () => ({
      message: 'Please confirm you understand the contractor will quote a call-out fee.',
    }),
  }),
  bookingId: z.string().max(100).optional(),
  clientId: z.string().max(254).optional(),
  tenantId: z.string().max(100).optional(),
  damagePhotos: z.array(z.string().url().max(500)).max(20).optional(),
  uploadedDocuments: z.array(z.string().url().max(500)).max(20).optional(),
});

export type ClaimSubmitInput = z.infer<typeof claimSubmitSchema>;

// ----- Claim tracking (server-augmented OUTPUT view) -----
//
// Nested shape returned by GET /api/claims/submit and rendered by
// `app/track/[claimId]/TrackClient.tsx`. Deliberately distinct from the
// flat submit schema above — the track page groups fields by section
// (client / property / damage / contractor / workflow) for presentation.

export const trackingClientSchema = z.object({
  fullName: z.string().min(1),
  phone: z.string(),
  email: z.string(),
});

export const trackingPropertySchema = z.object({
  address: z.string(),
  suburb: z.string(),
  state: z.string(),
  postcode: z.string(),
});

export const trackingDamageSchema = z.object({
  types: z.array(z.string()),
  urgencyLevel: z.string(),
  description: z.string(),
});

export const claimContractorSchema = z.object({
  companyName: z.string().nullable(),
  contactPerson: z.string().nullable(),
  directPhone: z.string().nullable(),
  assignedAt: z.string().nullable(),
  acceptedAt: z.string().nullable(),
});

export const claimWorkflowSchema = z.object({
  paymentProcessed: z.boolean(),
  contractorAssigned: z.boolean(),
  contractorAccepted: z.boolean(),
  initialContactMade: z.boolean(),
  jobScheduled: z.boolean(),
  makeSafeCompleted: z.boolean(),
  documentationProvided: z.boolean(),
  claimFinalized: z.boolean(),
});

export const claimTrackingSchema = z.object({
  id: z.string(),
  status: z.string(),
  createdAt: z.string(),
  client: trackingClientSchema,
  property: trackingPropertySchema,
  damage: trackingDamageSchema,
  contractor: claimContractorSchema,
  workflow: claimWorkflowSchema,
});

export type ClaimTracking = z.infer<typeof claimTrackingSchema>;

// ----- Proof of work -----

export const proofOfWorkEvidenceTypeSchema = z.enum([
  'BEFORE_PHOTO',
  'AFTER_PHOTO',
  'INVOICE',
  'COMPLETION_CERTIFICATE',
  'CLIENT_TESTIMONIAL',
  'INSURANCE_REPORT',
]);

export const proofOfWorkEvidenceSchema = z.object({
  id: z.string().optional(),
  type: proofOfWorkEvidenceTypeSchema,
  url: z.string(),
  description: z.string(),
  uploadedAt: z.string(),
});

export type ProofOfWorkEvidenceInput = z.infer<typeof proofOfWorkEvidenceSchema>;

export const propertyTypeSchema = z.enum([
  'RESIDENTIAL',
  'COMMERCIAL',
  'INDUSTRIAL',
  'INSTITUTIONAL',
]);

export const verificationStatusSchema = z.enum(['PENDING', 'VERIFIED', 'REJECTED']);

export const proofOfWorkSchema = z.object({
  id: z.string().optional(),
  workType: z.string(),
  projectName: z.string(),
  clientName: z.string(),
  clientContact: z.string(),
  projectAddress: z.string(),
  completionDate: z.string(),
  projectValue: z.number(),
  projectDescription: z.string(),
  damageType: z.array(z.string()),
  propertyType: propertyTypeSchema,
  emergencyResponse: z.boolean(),
  insuranceClaim: z.boolean(),
  insuranceCompany: z.string().optional(),
  evidence: z.array(proofOfWorkEvidenceSchema),
  verificationStatus: verificationStatusSchema.optional(),
  verificationNotes: z.string().optional(),
});

export type ProofOfWorkInput = z.infer<typeof proofOfWorkSchema>;

// ----- Native device token registration (iOS/Android Capacitor) -----
//
// DR-725 Phase 2 PR #1. Posted by src/lib/native-bridge.ts ->
// registerPushNotifications() after APNs/FCM returns a token.
//
// Data-class note: device tokens are CONFIDENTIAL (.claude/rules/privacy.md
// §1). They are not PII on their own but become correlated identifiers
// when joined with a claim or user. Never log in full.

export const nativePlatformSchema = z.enum(['ios', 'android']);

export const deviceTokenRegistrationSchema = z.object({
  /** Platform-supplied push token. APNs hex (64+ chars) or FCM token. */
  token: z.string().min(32).max(4096),
  platform: nativePlatformSchema,
  /** Optional stable device identifier for dedup on re-register. */
  deviceId: z.string().min(1).max(128).optional(),
  /** Optional claim ID if registration happens mid-flow. */
  claimId: z.string().min(1).max(128).optional(),
  /** App bundle identifier — authoritative check on the server. */
  appId: z.literal('au.com.disasterrecovery.app'),
  /** App version for compatibility audits (e.g. 1.0.0+12). */
  appVersion: z.string().min(1).max(32),
});

export type DeviceTokenRegistrationInput = z.infer<typeof deviceTokenRegistrationSchema>;

// ----- Reverse geocode (native geolocation auto-fill) -----
//
// DR-725 iOS App epic, Phase 2 PR #3. Posted by the "Use my current
// location" button on /claim so the server can call Google Geocoding
// and pre-fill the address fields.
//
// Privacy note (.claude/rules/privacy.md APP 3 + APP 5): coordinates
// are CONFIDENTIAL. Collect only on user tap. The route never logs the
// payload — only `{ ok, hasResult }`.

export const reverseGeocodeRequestSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export type ReverseGeocodeRequestInput = z.infer<typeof reverseGeocodeRequestSchema>;

// ----- Native claim photo upload (iOS/Android Capacitor) -----
//
// DR-725 Phase 2 PR #2. Posted by src/lib/native-bridge.ts -> capturePhoto()
// after the native camera returns a data URL.
//
// Data-class note: property photos + optional geo coordinates are
// CONFIDENTIAL (.claude/rules/privacy.md §1 / §3). Never log the bytes —
// only size + mime. Geo is only populated if the user granted Geolocation
// permission separately (APP 3 collection-limitation discipline).

/** 10 KB — reject anything smaller as likely garbage / truncation. */
const CLAIM_PHOTO_MIN_BYTES = 10 * 1024;
/** 20 MB — hard cap protects the server, the bucket, and the client's data allowance. */
const CLAIM_PHOTO_MAX_BYTES = 20 * 1024 * 1024;

/** data:image/<mime>;base64,<payload> — inbound from Capacitor Camera. */
const DATA_URL_IMAGE_PREFIX = /^data:image\/[a-zA-Z0-9.+-]+;base64,/;

function base64DecodedLength(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return 0;
  const payload = dataUrl.slice(commaIdx + 1);
  // Base64 decoded length = ceil(n/4) * 3 - padding
  const padding = payload.endsWith('==') ? 2 : payload.endsWith('=') ? 1 : 0;
  return Math.floor((payload.length * 3) / 4) - padding;
}

export const claimPhotoGeoSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracyMeters: z.number().nonnegative(),
});

export const claimPhotoUploadSchema = z.object({
  /** Must be a base64 data URL for an image MIME type, 10KB-20MB decoded. */
  photoDataUrl: z
    .string()
    .refine((s) => DATA_URL_IMAGE_PREFIX.test(s), {
      message: 'photoDataUrl must start with data:image/<mime>;base64,',
    })
    .refine(
      (s) => {
        const n = base64DecodedLength(s);
        return n >= CLAIM_PHOTO_MIN_BYTES && n <= CLAIM_PHOTO_MAX_BYTES;
      },
      { message: 'photoDataUrl decoded size must be between 10KB and 20MB' },
    ),
  /** Optional — photos may be captured pre-claim and attached later. */
  claimId: z.string().min(1).max(128).optional(),
  platform: nativePlatformSchema,
  /** App bundle identifier — authoritative check on the server (spoof guard). */
  appId: z.literal('au.com.disasterrecovery.app'),
  appVersion: z.string().min(1).max(32),
  /** ISO 8601 capture timestamp from the device clock. */
  capturedAt: z.string().datetime({ offset: true }),
  /** Optional — only populated if user granted Geolocation permission. */
  geo: claimPhotoGeoSchema.optional(),
});

export type ClaimPhotoUploadInput = z.infer<typeof claimPhotoUploadSchema>;
