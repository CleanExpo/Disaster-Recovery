/** The answers the claim form shows only while "I have insurance" is ticked. */
const INSURANCE_ANSWERS = [
  'insuranceCompany',
  'policyNumber',
  'insuranceClaimNumber',
  'excessAmount',
  'assessorDetails',
] as const;

/** Unticking insurance hides these answers from the customer, so they are not part of the claim. */
export function withoutHiddenInsurance<T extends { hasInsurance?: boolean }>(claim: T): T {
  if (claim.hasInsurance !== false) return claim;
  const shown: T & Partial<Record<(typeof INSURANCE_ANSWERS)[number], unknown>> = { ...claim };
  for (const answer of INSURANCE_ANSWERS) delete shown[answer];
  return shown;
}
