import { describe, expect, it } from 'vitest';
import { claimPayload, claimProblem } from '@/lib/claims/claim-payload';
import { bookingSchema } from '@/lib/validation/booking';
import { maxLengthOf } from '@/lib/validation/limits';
import { claimSubmitSchema } from '@/lib/validation/schemas';

const claim = {
  fullName: 'Joe Smith',
  phone: '0412345678',
  email: 'joe@example.test',
  propertyAddress: '42 Example Street',
  suburb: 'Brisbane',
  state: 'QLD',
  postcode: '4000',
  propertyType: 'house',
  damageTypes: ['Water/Flood Damage'],
  damageDescription: 'Burst pipe',
  urgencyLevel: 'urgent',
  hasInsurance: true,
  calloutFeeAcknowledged: true,
};

describe('claimProblem', () => {
  it('passes 1,000 characters and refuses 1,001, naming the answer and its step', () => {
    expect(claimProblem({ ...claim, assessorDetails: 'a'.repeat(1000) })).toBeNull();
    expect(claimProblem({ ...claim, assessorDetails: 'a'.repeat(1001) })).toEqual({
      step: 2,
      message: 'Please shorten the assessor details to 1,000 characters or fewer.',
    });
  });

  it('reports only what has been asked so far', () => {
    const late = { ...claim, calloutFeeAcknowledged: false, excessAmount: '1.234' };
    expect(claimProblem(late, 1)).toBeNull();
    expect(claimProblem(late, 2)).toMatchObject({ step: 2 });
    expect(claimProblem({ ...late, email: 'nope' }, 1)).toMatchObject({ step: 1 });
  });

  it('does not refuse an answer the customer can no longer see', () => {
    const hidden = { ...claim, hasInsurance: false, assessorDetails: 'a'.repeat(1001) };
    expect(claimProblem(hidden)).toBeNull();
    expect(claimPayload(hidden)).not.toHaveProperty('assessorDetails');
  });
});

describe('claimPayload', () => {
  it('leaves out blanks and anything the server does not take', () => {
    const sent = claimPayload({ ...claim, policyNumber: '', paymentAmount: 2750, hasPhotos: true });
    expect(sent).toEqual({ ...claim, paymentConfirmed: false });
  });
});

describe('maxLengthOf', () => {
  it.each([
    [claimSubmitSchema, 'assessorDetails', 1000],
    [claimSubmitSchema, 'fullName', 200],
    [claimSubmitSchema, 'phone', 30],
    [claimSubmitSchema, 'damageDate', undefined],
    [bookingSchema, 'company', 200],
    [bookingSchema, 'phone', 30],
  ])('reads the limit from the rule itself (%#)', (schema, field, limit) => {
    expect(maxLengthOf(schema, field)).toBe(limit);
  });
});
