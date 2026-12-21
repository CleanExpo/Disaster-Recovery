import { z } from 'zod';

const AUSTRALIA = [/^0[23478]\d{8}$/, /^1[38]00\d{6}$/, /^13\d{4}$/];
const NEW_ZEALAND = [/^0[34679]\d{7}$/, /^02\d{7,9}$/, /^0[58]0[08]\d{6,7}$/];

/** The number as dialled inside Australia or New Zealand. */
function domestic(digits: string): string {
  const international = digits.match(/^(?:\+|00)?6[14]0?([1-9]\d{6,9})$/);
  return international ? `0${international[1]}` : digits;
}

/**
 * A number someone could ring back: Australian, New Zealand, or any international number written with its +. Spaces,
 * dashes, dots and brackets are how people write numbers, so they never count.
 */
export function isReachablePhone(typed: string): boolean {
  const digits = typed.replace(/[\s().-]/g, '');
  const local = domestic(digits);
  if ([...AUSTRALIA, ...NEW_ZEALAND].some((pattern) => pattern.test(local))) return true;
  return /^\+(?!6[14])[1-9]\d{7,14}$/.test(digits);
}

export const PHONE_MESSAGE = 'Please check the phone number, for example 0400 123 456.';

/** The one phone rule for every public form. Keeps the number as the customer wrote it. */
export const phoneSchema = z
  .string()
  .trim()
  .max(30, PHONE_MESSAGE)
  .refine(isReachablePhone, PHONE_MESSAGE);
