import { z } from 'zod';

const AUSTRALIA = [/^0[23478]\d{8}$/, /^1[38]00\d{6}$/, /^13\d{4}$/];
const NEW_ZEALAND = [/^0[34679]\d{7}$/, /^02\d{7,9}$/, /^0[58]0[08]\d{6,7}$/];

/** Spaces, dashes, dots and brackets are how people write numbers, so they never count. `local`: as dialled at home. */
function read(typed: string) {
  const digits = typed.replace(/[\s().-]/g, '');
  const [, code, rest] = digits.match(/^(?:\+|00)?(6[14])0?([1-9]\d{6,9})$/) ?? [];
  return { digits, code, local: code ? `0${rest}` : digits };
}

/** What a number can stand for, to compare two of them: without a country code it can be either country's. */
export function phoneMeans(typed: string): string[] {
  const { digits, code, local } = read(typed);
  if (code) return [`${code} ${local}`];
  return digits.startsWith('0') ? [`61 ${digits}`, `64 ${digits}`] : [digits].filter(Boolean);
}

/** A number someone could ring back: Australian, New Zealand, or any international number written with its +. */
export function isReachablePhone(typed: string): boolean {
  // A country code says whose rule applies. Without one, either country's number is fine.
  const { digits, code, local } = read(typed);
  const rules = { 61: AUSTRALIA, 64: NEW_ZEALAND }[code] ?? [...AUSTRALIA, ...NEW_ZEALAND];
  if (rules.some((pattern) => pattern.test(local))) return true;
  return /^\+(?!6[14])[1-9]\d{7,14}$/.test(digits);
}

export const PHONE_MESSAGE = 'Please check the phone number, for example 0400 123 456.';

/** The one phone rule for every public form. Keeps the number as the customer wrote it. */
export const phoneSchema = z
  .string()
  .trim()
  .max(30, PHONE_MESSAGE)
  .refine(isReachablePhone, PHONE_MESSAGE);
