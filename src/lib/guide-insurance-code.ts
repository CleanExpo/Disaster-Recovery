/**
 * General Insurance Code of Practice wording used on guide pages (DR-1036).
 *
 * Each sentence states one Code commitment together with its conditions, so a
 * guide page never paraphrases a timeframe on its own. Pages import these
 * constants instead of writing "10 business days" or "30 calendar days"
 * themselves; a second copy drifts from the Code.
 *
 * Source: General Insurance Code of Practice (takes effect 5 October 2021,
 * updated October 2023), https://insurancecouncil.com.au/cop/ , read on
 * 14/12/2026. Change a sentence
 * only against the Code's own text.
 */

export const GENERAL_INSURANCE_CODE_URL = 'https://insurancecouncil.com.au/cop/';

/** Further information or assessment needed. */
export const CODE_CLAIM_INFORMATION =
  'Under the General Insurance Code of Practice, if your insurer needs further information or an assessment, it will tell you what information it needs within 10 business days of receiving your claim.';

/** Claim decision. */
export const CODE_CLAIM_DECISION =
  'Once it has all relevant information and has completed all its enquiries, it will tell you its decision on your claim within 10 business days.';

/** Alternative timetable. */
export const CODE_ALTERNATIVE_TIMETABLE =
  'If these timeframes are not practical, for example because your claim is complex, the insurer will agree a reasonable alternative timetable with you, or give you details of its complaints process if you cannot agree.';

/** Information and reports relied on when a claim is denied or not paid in full. */
export const CODE_DENIAL_REPORTS =
  'If your insurer denies your claim or does not pay it in full, it must tell you in writing why, and you can ask for the information about you it relied on and for copies of any service supplier or expert reports it relied on. The Code says it will give you these within 10 business days. The Code allows an insurer to refuse access in some limited circumstances, and it must then tell you its reasons.';

/** Complaint decision and what happens if it is delayed. */
export const CODE_COMPLAINT_DECISION =
  'If you make a complaint, the Code says your insurer will decide it within 30 calendar days. If it cannot, it will tell you in writing before that deadline the reasons for the delay and about your right to take your complaint to the Australian Financial Complaints Authority (AFCA).';

/** AFCA. */
export const CODE_AFCA =
  "You can take your complaint to AFCA, including if your insurer has not resolved it within 30 calendar days of receiving it. Under AFCA's rules, a complaint may be referred back to the insurer if it has not been through the insurer's complaints process first. AFCA's decisions are binding on the insurer in the way set out in AFCA's rules.";
