/** Answers the customer can no longer see are never sent or saved. */
import { expect, it } from 'vitest';
import { withoutHiddenInsurance } from '../hidden-insurance';

const claim = {
  fullName: 'Sam',
  insuranceCompany: 'Example Insurance',
  policyNumber: 'P-1',
  insuranceClaimNumber: 'C-1',
  excessAmount: '750',
  assessorDetails: 'Alex, Tuesday',
};

it('drops every insurance answer once insurance is unticked', () => {
  expect(withoutHiddenInsurance({ ...claim, hasInsurance: false })).toEqual({
    fullName: 'Sam',
    hasInsurance: false,
  });
});

it.each([true, undefined])('keeps them when hasInsurance is %s', (hasInsurance) => {
  expect(withoutHiddenInsurance({ ...claim, hasInsurance })).toEqual({ ...claim, hasInsurance });
});
