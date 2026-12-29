/**
 * Tropical Cyclone Alfred: the one place its dates and figures are kept.
 *
 * Alfred was in South East Queensland and northern New South Wales in March
 * 2025. About 20 pages once said March 2026, and some placed it in Far North
 * Queensland. Pages use these values instead of retyping them, and
 * src/lib/__tests__/cyclone-alfred-dates.test.ts fails if the wrong year or
 * place returns.
 *
 * Sources opened and checked 29/12/2026.
 */

/** The only page about the event. Older addresses redirect here (next.config.mjs). */
export const ALFRED_PAGE = '/events/cyclone-alfred-queensland-2025';

export const ALFRED_SOURCES = {
  bom: 'https://www.bom.gov.au/cyclone/history/Alfred2025.shtml',
  insuranceCouncil:
    'https://insurancecouncil.com.au/resource/extreme-weather-cost-3-5-billion-in-2025',
  perils:
    'https://www.perils.org/news/aud-1-877m-perils-releases-final-industry-loss-footprint-for-cyclone-alfred',
  disasterAssist:
    'https://www.disasterassist.gov.au/Pages/disasters/queensland/tropical-cyclone-alfred-march-2025.aspx',
  disasterAssistNsw:
    'https://www.disasterassist.gov.au/Pages/disasters/new-south-wales/tropical-cyclone-alfred-severe-weather-march-2025.aspx',
  qldGrants:
    'https://www.qld.gov.au/community/disasters-emergencies/disasters/money-finance/eligibility-apply/tc-alfred-march-2025',
} as const;

export type AlfredArea = 'brisbane' | 'gold-coast' | 'sunshine-coast' | 'ipswich';

/** What the Bureau of Meteorology report says for each area. */
export const ALFRED_AREA_FACTS: Record<AlfredArea, string> = {
  brisbane:
    'The Bureau recorded wind gusts of 93 km/h at Brisbane Airport and 104 km/h at Redcliffe. Brisbane had 275.2 mm of rain in one day, its highest daily total since January 1974.',
  'gold-coast':
    'The Bureau recorded a wind gust of 107 km/h at the Gold Coast Seaway. Upper Springbrook, in the hinterland, had 1,146 mm of rain in the seven days to 10 March.',
  'sunshine-coast':
    'The Bureau reported that many Sunshine Coast areas were inundated, including Nambour. Diamond Valley, in the Maroochy River catchment, had 433 mm of rain in one day.',
  ipswich:
    'The Bureau reported major flooding in the Bremer River, and in the Lockyer, Laidley and Warrill Creeks.',
};

export const ALFRED_CLAIM_QUESTION = 'Can I still claim for damage from Ex-TC Alfred?';

export const ALFRED_CLAIM_ANSWER =
  'Alfred was in March 2025. Whether an insurer will look at new or further damage depends on your policy and its own assessment, so ask your insurer as soon as you notice a problem. Keep dated photos and any earlier reports. Disaster Recovery does not give insurance advice.';
