import { describe, expect, it } from 'vitest';

import { isReachablePhone, phoneSchema } from '../phone';

describe('phone numbers customers type (UNI-4217)', () => {
  it.each([
    '0400 123 456', // the contact form's own example
    '0400000000',
    '+61 400 000 000',
    '61400000000',
    '(07) 5555 5555',
    '07-5555-5555',
    '1300 000 000',
    '13 00 00',
    '021 555 555', // New Zealand mobile
    '+64 21 555 5555',
    '(09) 555 5555', // New Zealand landline
    '+64 9 555 5555',
    '0800 555 555',
    '+44 20 7946 0958', // an owner who is overseas
  ])('accepts %s', (typed) => {
    expect(isReachablePhone(typed)).toBe(true);
  });

  it.each([
    '',
    '   ',
    '12',
    '0400 123',
    '0400 123 456 789 0',
    'call me',
    '0400 123 45x',
    '0000000000',
    '+61 9 555 5555', // a New Zealand landline behind Australia's code
    '+64 7 5555 5555', // and the other way round
  ])('refuses %j', (typed) => {
    expect(isReachablePhone(typed)).toBe(false);
  });

  it('keeps the number as typed, without the spaces around it, and explains a refusal', () => {
    expect(phoneSchema.parse(' 0400 123 456 ')).toBe('0400 123 456');
    const refused = phoneSchema.safeParse('12');
    expect(refused.success).toBe(false);
    expect(refused.error?.issues[0].message).toMatch(/phone number/i);
  });
});
