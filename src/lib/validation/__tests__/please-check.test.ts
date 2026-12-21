import { describe, expect, it } from 'vitest';
import { PHONE_MESSAGE } from '../phone';
import { pleaseCheck } from '../please-check';
import { claimSubmitSchema } from '../schemas';

const claim = {
  fullName: "Sam O'Brien",
  email: 'sam@example.test',
  phone: '0400 123 456',
  propertyAddress: '12 Example Street',
  damageTypes: ['Water/Flood Damage'],
  damageDescription: 'Burst pipe',
  calloutFeeAcknowledged: true,
};

function said(change: Record<string, unknown>): string {
  const result = claimSubmitSchema.safeParse({ ...claim, ...change });
  if (result.success) throw new Error('expected a refusal');
  return pleaseCheck(result.error);
}

describe('pleaseCheck', () => {
  it('names the answer in plain words', () => {
    expect(said({ email: 'nope' })).toBe('Please check the email address.');
    expect(said({ postcode: '12' })).toBe('Please check the postcode.');
    expect(said({ damageTypes: [] })).toBe('Please check the type of damage.');
  });

  it('keeps a message that was written for customers', () => {
    expect(said({ phone: '12' })).toBe(PHONE_MESSAGE);
    expect(said({ calloutFeeAcknowledged: false })).toMatch(/^Please confirm you understand/);
  });

  it('says how long an answer may be when it is too long', () => {
    expect(said({ assessorDetails: 'a'.repeat(1001) })).toBe(
      'Please shorten the assessor details to 1,000 characters or fewer.',
    );
  });

  it('never shows a field name nobody has translated', () => {
    expect(said({ damagePhotos: ['not a link'] })).toBe('Please check your answers.');
  });
});
