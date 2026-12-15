/**
 * Guard test: guide pages make no claim the business cannot back.
 *
 * DR-1041 (15/12/2026). A review sweep found guide pages that said Disaster
 * Recovery bills the client, promised response times with no evidence, quoted
 * an old homeowner fee, told claimants to upload photos the claim form keeps on
 * the device, and carried a spliced dispatch-timing sentence. Each kind has its
 * own check below.
 *
 * - Billing: the IICRC-certified contractor bills the client directly
 *   (.claude/rules/business-rules.md sections 1-2, ADR-014).
 * - Fees: the only approved fee wording is CALLOUT_FEE_EXPLAINER in
 *   src/lib/claims/callout-fee-notice.ts.
 * - Timing: no response time or availability promise has evidence behind it;
 *   the contractor confirms timing for the area.
 * - Photos: app/claim/ClaimFormClient.tsx keeps captures on the device.
 *
 * Page titles and the `metadata` export are not scanned: they belong to
 * DR-1012 (titles) and DR-1038 (search descriptions).
 *
 * Pages that still carry a claim and were outside DR-1041 are listed in
 * guide-claims-baseline.json; DR-1043 cleans them. That list may only shrink:
 * a listed page that is now clean fails the test until it is removed.
 */

import { describe, it, expect } from 'vitest';
import baseline from './guide-claims-baseline.json';
import {
  CONTROLS,
  KINDS,
  VARIANTS,
  claimText,
  guideFiles,
  hits,
  toPosix,
  type Kind,
} from './guide-claims-scan';

const BASELINE = baseline as Record<Kind, string[]>;
const files = guideFiles();

describe('guide page claims (DR-1041)', () => {
  it('scans the guide pages', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('page paths use forward slashes on every platform', () => {
    expect(toPosix('app\\guides\\mould\\page.tsx', '\\')).toBe('app/guides/mould/page.tsx');
    expect(files.filter((f) => f.path.includes('\\'))).toEqual([]);
  });

  it('strips only the metadata export, however it is indented', () => {
    const src = [
      "export const metadata = { description: 'Available 24/7 { nationwide }' ,",
      '  openGraph: { title: "x" }',
      '  };',
      "const faq = { text: 'Contractors respond 24/7.' };",
    ].join('\n');
    const text = claimText(src);
    expect(text).not.toContain('nationwide');
    expect(hits('response', text)).toBe(true);
  });

  it('the baseline lists each page once per kind', () => {
    for (const kind of KINDS) {
      expect(new Set(BASELINE[kind]).size).toBe(BASELINE[kind].length);
    }
  });

  for (const kind of KINDS) {
    describe(kind, () => {
      it('recognises a bad line and passes a clean one', () => {
        expect(hits(kind, CONTROLS[kind].bad)).toBe(true);
        expect(hits(kind, CONTROLS[kind].good)).toBe(false);
        for (const variant of VARIANTS[kind] ?? []) expect(hits(kind, variant)).toBe(true);
      });

      it('no guide page outside the shrinking baseline carries the claim', () => {
        const allowed = new Set(BASELINE[kind]);
        const offenders = files.filter((f) => hits(kind, f.text)).map((f) => f.path);
        expect(offenders.filter((p) => !allowed.has(p))).toEqual([]);
      });

      it('every baseline page still carries the claim (the list only shrinks)', () => {
        const offending = new Set(files.filter((f) => hits(kind, f.text)).map((f) => f.path));
        expect(BASELINE[kind].filter((p) => !offending.has(p))).toEqual([]);
      });
    });
  }
});
