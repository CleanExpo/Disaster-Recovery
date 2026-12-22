import type { ZodIssue } from 'zod';

const FIELDS: Record<string, string> = {
  name: 'your name',
  fullName: 'your name',
  firstName: 'your name',
  lastName: 'your name',
  email: 'the email address',
  phone: 'the phone number',
  service: 'the service',
  serviceType: 'the service',
  urgency: 'how urgent it is',
  urgencyLevel: 'how urgent it is',
  message: 'the message',
  propertyAddress: 'the property address',
  streetAddress: 'the property address',
  suburb: 'the suburb',
  state: 'the state',
  postcode: 'the postcode',
  date: 'the date',
  time: 'the time',
  propertyType: 'the property type',
  preferredContact: 'the preferred contact method',
  hasInsurance: 'the insurance answer',
  estimatedDamage: 'the estimated damage',
  clock: 'the clock the property uses',
  damageTypes: 'the type of damage',
  damageDate: 'the date of the damage',
  damageDescription: 'the description of the damage',
  additionalNotes: 'the description of the damage',
  accessInstructions: 'the access instructions',
  insuranceCompany: 'the insurance company',
  insuranceProvider: 'the insurance company',
  policyNumber: 'the policy number',
  insuranceClaimNumber: 'the insurance claim number',
  excessAmount: 'the excess amount',
  assessorDetails: 'the assessor details',
  affectedAreas: 'the affected areas',
  hazards: 'the safety hazards',
  company: 'the company',
};

/** What to tell the customer about the first answer the server could not accept. Never the validator's own words. */
export function pleaseCheck(error: { issues: ZodIssue[] }): string {
  const [issue] = error.issues;
  // Written for customers where the rule is defined.
  if (issue.message.startsWith('Please ')) return issue.message;
  const answer = FIELDS[String(issue.path[0])] ?? 'your answers';
  if (issue.code === 'too_big' && issue.type === 'string') {
    return `Please shorten ${answer} to ${issue.maximum.toLocaleString('en-AU')} characters or fewer.`;
  }
  return `Please check ${answer}.`;
}
