/**
 * General Insurance Code of Practice wording used on guide pages (DR-1036).
 *
 * Pages import only the composed passages exported below. Each passage opens
 * with the condition that the Code applies (the insurer has adopted it) and
 * carries every condition the Code attaches to the timeframe it states,
 * including the alternative timetable. A page therefore cannot show a Code
 * timeframe without its conditions. The single sentences are not exported.
 *
 * Source: General Insurance Code of Practice (takes effect 5 October 2021,
 * updated October 2023), https://insurancecouncil.com.au/cop/ , read on
 * 14/12/2026. Change a sentence only against the Code's own text.
 */

export const GENERAL_INSURANCE_CODE_URL = 'https://insurancecouncil.com.au/cop/';

const APPLIES =
  'The General Insurance Code of Practice applies if your insurer has adopted it; the Insurance Council of Australia publishes a list of insurers that have.';

const CLAIM_INFORMATION =
  'Under the Code, if your insurer needs further information or an assessment, it will tell you what information it needs within 10 business days of receiving your claim.';

const CLAIM_DECISION =
  'Once it has all relevant information and has completed all its enquiries, it will tell you its decision on your claim within 10 business days.';

const ALTERNATIVE_TIMETABLE =
  'If these timeframes are not practical, for example because your claim is complex, the insurer will agree a reasonable alternative timetable with you, or give you details of its complaints process if you cannot agree.';

const DENIAL_REPORTS =
  'Under the Code, if your insurer denies your claim or does not pay it in full, it will tell you in writing why, and you can ask for the information about you it relied on and for copies of any service supplier or expert reports it relied on. The Code says it will give you these within 10 business days. The Code allows an insurer to refuse access in some limited circumstances, and it must then tell you its reasons.';

const COMPLAINT_DECISION =
  'If you make a complaint, the Code says your insurer will decide it within 30 calendar days. If it cannot, it will tell you in writing before that deadline the reasons for the delay and about your right to take your complaint to the Australian Financial Complaints Authority (AFCA).';

const AFCA =
  "You can take your complaint to AFCA, including if your insurer has not resolved it within 30 calendar days of receiving it. Under AFCA's rules, a complaint may be referred back to the insurer if it has not been through the insurer's complaints process first. AFCA's decisions are binding on the insurer in the way set out in AFCA's rules.";

/** Claim handling timeframes, with the alternative timetable. */
export const CODE_CLAIM_TIMEFRAMES = [
  APPLIES,
  CLAIM_INFORMATION,
  CLAIM_DECISION,
  ALTERNATIVE_TIMETABLE,
].join(' ');

/** A denied or part-paid claim: reasons, reports relied on, and the alternative timetable. */
export const CODE_DENIAL = [APPLIES, DENIAL_REPORTS, ALTERNATIVE_TIMETABLE].join(' ');

/** Complaints and AFCA. */
export const CODE_COMPLAINTS = [APPLIES, COMPLAINT_DECISION, AFCA].join(' ');
