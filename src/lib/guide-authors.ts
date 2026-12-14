import type { GuideAuthor } from '@/components/antigravity/AgGuidePageTemplate';

/**
 * Guide author records, surfaced in the visible citation block and the
 * Article JSON-LD of every guide page. A record is published as an
 * Organization unless it has type 'Person' (DR-1034).
 *
 * DR-1028 (founder ruling, 14/12/2026): credential lists and "IICRC-Certified"
 * job titles were removed because nothing on record shows the editorial team
 * holds them. Add a credential back only with evidence behind it
 * (src/lib/__tests__/guide-authors.test.ts guards this).
 */

/** Default author for water damage and general restoration guides. */
export const WATER_DAMAGE_AUTHOR: GuideAuthor = {
  name: 'NRPG Technical Editorial Team',
  url: 'https://disasterrecovery.com.au/about',
};

/** Author for insurance and claims-related guides. */
export const INSURANCE_GUIDE_AUTHOR: GuideAuthor = {
  name: 'NRPG Technical Editorial Team',
  url: 'https://disasterrecovery.com.au/about',
};

/** Author for fire and smoke damage guides. */
export const FIRE_DAMAGE_AUTHOR: GuideAuthor = {
  name: 'NRPG Technical Editorial Team',
  url: 'https://disasterrecovery.com.au/about',
};

/** Author for mould remediation guides. */
export const MOULD_AUTHOR: GuideAuthor = {
  name: 'NRPG Technical Editorial Team',
  url: 'https://disasterrecovery.com.au/about',
};
