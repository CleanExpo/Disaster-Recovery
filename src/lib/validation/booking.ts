import { z } from 'zod';
import { phoneSchema } from './phone';

/** The form's choice for "as soon as possible" instead of a clock time. */
export const AS_SOON_AS_POSSIBLE = 'Emergency';

/** The ranges the form offers, and the top of each one. */
export const ESTIMATES = {
  '0-5000': 5000,
  '5000-10000': 10000,
  '10000-25000': 25000,
  '25000-50000': 50000,
  '50000+': 50000,
} as const;
const estimates = Object.keys(ESTIMATES) as [keyof typeof ESTIMATES, ...(keyof typeof ESTIMATES)[]];

/** What a booking may say. The booking page and the server both read it from here. */
export const bookingSchema = z.object({
  // Service Details
  serviceType: z.enum([
    'water',
    'fire',
    'mould',
    'storm',
    'flood',
    'structural',
    'biohazard',
    'other',
  ]),
  urgency: z.enum(['emergency', 'urgent', 'routine', 'planning']),
  propertyType: z.enum(['residential', 'commercial', 'industrial']),
  estimatedDamage: z.enum(estimates).optional(),

  // Schedule
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^(\d{2}:\d{2}|Emergency)$/),
  // Which clock that time is on, asked only where the postcode has two.
  clock: z.string().max(50).optional(),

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
export type BookingInput = z.infer<typeof bookingSchema>;
