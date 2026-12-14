/**
 * Unit tests for src/lib/guide-authors.ts and the guide template's citation block.
 *
 * The author records are surfaced into Article JSON-LD on every guide page, as an
 * Organization unless a record has type 'Person' (DR-1034).
 *
 * DR-1028 (founder ruling, 14/12/2026): nothing on record shows that the
 * editorial team holds IICRC credentials, or that every guide's practices are
 * certified against S500:2025/S520:2025. Those claims were removed site-wide.
 * These tests stop them coming back without evidence.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  WATER_DAMAGE_AUTHOR,
  INSURANCE_GUIDE_AUTHOR,
  FIRE_DAMAGE_AUTHOR,
  MOULD_AUTHOR,
} from '../guide-authors';

const ALL_AUTHORS = [
  WATER_DAMAGE_AUTHOR,
  INSURANCE_GUIDE_AUTHOR,
  FIRE_DAMAGE_AUTHOR,
  MOULD_AUTHOR,
] as const;

describe('guide-authors', () => {
  it('every author has a name and an on-site url', () => {
    for (const author of ALL_AUTHORS) {
      expect(author.name.length).toBeGreaterThan(0);
      expect(author.url).toMatch(/^https:\/\/disasterrecovery\.com\.au\//);
    }
  });

  it('every author name uses the canonical NRPG editorial-team string', () => {
    for (const author of ALL_AUTHORS) {
      expect(author.name).toBe('NRPG Technical Editorial Team');
    }
  });

  it('no author record claims a credential the business has not evidenced', () => {
    for (const author of ALL_AUTHORS) {
      expect(author.credentials ?? []).toEqual([]);
      expect(author.jobTitle ?? '').not.toMatch(/IICRC|certified|adviser|advisor/i);
    }
  });
});

describe('AgGuidePageTemplate citation block', () => {
  it('does not print a hard-coded standards certification line', () => {
    const src = readFileSync(
      join(process.cwd(), 'src/components/antigravity/AgGuidePageTemplate.tsx'),
      'utf8',
    );
    expect(src).not.toMatch(/certified practices/i);
  });
});
