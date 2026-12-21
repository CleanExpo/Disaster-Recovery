import { withoutHiddenInsurance } from './hidden-insurance';
import { pleaseCheck } from '@/lib/validation/please-check';
import { claimSubmitSchema } from '@/lib/validation/schemas';

/** The step of the claim form that asks for each answer. Everything else is on step 1. */
const LATER_STEPS: Record<string, number> = {
  hasInsurance: 2,
  insuranceCompany: 2,
  policyNumber: 2,
  insuranceClaimNumber: 2,
  excessAmount: 2,
  assessorDetails: 2,
  authorizePropertyAccess: 3,
  authorizeInsuranceLiaison: 3,
  authorizeWorkCommencement: 3,
  privacyCollectionNotice: 3,
  understandPlatformRole: 3,
  acceptContractorCommunication: 3,
  agreeToTerms: 3,
  calloutFeeAcknowledged: 4,
};

/** The one version of a claim that is checked, sent, and queued: what the customer can see and has answered. */
export function claimPayload(form: Record<string, unknown>): Record<string, unknown> {
  const shown: Record<string, unknown> = withoutHiddenInsurance(form);
  const answered = Object.keys(claimSubmitSchema.shape).filter(
    (field) => shown[field] !== undefined && shown[field] !== '',
  );
  return {
    ...Object.fromEntries(answered.map((field) => [field, shown[field]])),
    paymentConfirmed: false,
  };
}

/** The first answer, up to that step, that the server would refuse. The server applies this same rule. */
export function claimProblem(
  form: Record<string, unknown>,
  upToStep = 4,
): { step: number; message: string } | null {
  const checked = claimSubmitSchema.safeParse(claimPayload(form));
  if (checked.success) return null;
  const [first] = checked.error.issues
    .map((issue) => ({ issue, step: LATER_STEPS[String(issue.path[0])] ?? 1 }))
    .filter(({ step }) => step <= upToStep)
    .sort((a, b) => a.step - b.step);
  return first ? { step: first.step, message: pleaseCheck({ issues: [first.issue] }) } : null;
}
