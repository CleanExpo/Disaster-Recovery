/**
 * Guard test: customer-facing copy makes no claim the business cannot back.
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
 * DR-1043 widened the scan from app/guides/ to every customer-facing copy file
 * (SCAN_ROOTS), and changed the baseline from a list of pages to a count of
 * claims per file and kind, so a new claim on a page that already has one of
 * the same kind is caught. The `metadata` export is not scanned (DR-1038).
 *
 * guide-claims-baseline.json holds the claims still to be cleaned. It may only
 * shrink: a file whose count drops fails the test until its entry is lowered.
 */

import { describe, it, expect } from 'vitest';
import baseline from './guide-claims-baseline.json';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';
import {
  CONTROLS,
  KINDS,
  NEGATED,
  NOT_NEGATED,
  VARIANTS,
  claimText,
  copyFiles,
  countHits,
  countsByKind,
  hits,
  toPosix,
  type Counts,
} from './guide-claims-scan';

const BASELINE = baseline as Counts;
const files = copyFiles();
const counts = countsByKind(files);

// The wording pages are cleaned to. A replacement that tripped the guard would
// make every fix fail.
const REPLACEMENTS = [
  CALLOUT_FEE_EXPLAINER,
  'Your IICRC-certified contractor bills you directly.',
  'The contractor confirms timing for your area.',
  'Keep your photos on your phone to show the contractor.',
  'Check your policy or ask your insurer what it covers.',
];

describe('customer-facing claims (DR-1041, DR-1043)', () => {
  it('scans guide pages, other pages and shared content', () => {
    const paths = new Set(files.map((f) => f.path));
    expect(files.length).toBeGreaterThan(500);
    expect(paths.has('app/guides/fire-damage/page.tsx')).toBe(true);
    expect(paths.has('app/how-it-works/page.tsx')).toBe(true);
    expect(paths.has('src/lib/location-content/faq-generator.ts')).toBe(true);
    // Rendered copy that lives outside the scanned folders (DR-1043 review).
    expect(paths.has('lib/whos-first-generator.ts')).toBe(true);
    expect(paths.has('src/lib/internal-links.ts')).toBe(true);
    expect(paths.has('app/settings/language/page.tsx')).toBe(true);
    expect(paths.has('app/minimal/page.js')).toBe(true);
    expect([...paths].some((p) => p.startsWith('app/api/'))).toBe(false);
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

  it('a comment that mentions the metadata export does not hide page text', () => {
    const src = [
      '// export const metadata is set in layout.tsx {',
      "const faq = { text: 'Contractors respond 24/7.' };",
      '// }',
    ].join('\n');
    expect(countHits('response', claimText(src))).toBe(1);
  });

  it('scans visible titles and headings on their own lines', () => {
    const src = [
      'const sections = [',
      '  {',
      "    title: 'Help available 24/7',",
      "    body: 'x',",
      '  },',
      '];',
      '<Hero',
      '  title="Crews ready day or night"',
      '/>',
    ].join('\n');
    expect(countHits('response', claimText(src))).toBe(2);
  });

  it('removes only the metadata statement, whatever its shape', () => {
    const indented = "  export const metadata = { title: '24/7' };\nconst a = 'x';";
    expect(countHits('response', claimText(indented))).toBe(0);
    const shared = "export const metadata = shared;\nconst faq = { title: 'Help 24/7' };";
    expect(countHits('response', claimText(shared))).toBe(1);
    const apostrophe = [
      'export const metadata = {',
      "  // don't index this one",
      "  robots: 'noindex',",
      '};',
      "const faq = { title: 'Help 24/7' };",
    ].join('\n');
    expect(countHits('response', claimText(apostrophe))).toBe(1);
  });

  it('a block comment cannot hide or fake page text', () => {
    const hidden = "/*\nexport const metadata =\n*/\nconst faq = { title: '24/7' };";
    expect(countHits('response', claimText(hidden))).toBe(1);
    expect(countHits('billing', claimText('// We bill you.\n{/* We bill you. */}'))).toBe(0);
  });

  it('counts every claim, so a second one on the same page is caught', () => {
    const text = 'Contractors respond 24/7.\nCall us 24/7 on the hotline.';
    expect(countHits('response', text)).toBe(2);
  });

  it('counts one claim once, however many patterns match it', () => {
    expect(countHits('response', 'Contractors arrive within 2 hours.')).toBe(1);
    expect(countHits('billing', 'Through Disaster Recovery, we bill you directly.')).toBe(1);
    // A paraphrase plus a new claim raises the count.
    expect(countHits('response', 'Contractors arrive within two hours. We respond 24/7.')).toBe(2);
    expect(countHits('photo', 'Upload photos then upload images then upload videos.')).toBe(3);
  });

  it('matches across line breaks in the source, as the page reads', () => {
    expect(countHits('response', 'We respond within\n      2 hours.')).toBe(1);
  });

  it('the cleaned-to wording carries no claim of any kind', () => {
    for (const line of REPLACEMENTS) {
      for (const kind of KINDS)
        expect({ kind, line, n: countHits(kind, line) }).toEqual({ kind, line, n: 0 });
    }
  });

  it('the baseline holds positive whole counts only', () => {
    expect(Object.keys(BASELINE).sort()).toEqual([...KINDS].sort());
    for (const kind of KINDS) {
      const section: unknown = BASELINE[kind];
      expect(typeof section === 'object' && section !== null && !Array.isArray(section)).toBe(true);
      for (const [path, n] of Object.entries(BASELINE[kind])) {
        expect({ path, n, ok: Number.isInteger(n) && n > 0 }).toEqual({ path, n, ok: true });
      }
    }
  });

  for (const kind of KINDS) {
    describe(kind, () => {
      it('recognises a bad line and passes a clean one', () => {
        expect(hits(kind, CONTROLS[kind].bad)).toBe(true);
        expect(hits(kind, CONTROLS[kind].good)).toBe(false);
        for (const variant of VARIANTS[kind] ?? [])
          expect({ variant, hit: hits(kind, variant) }).toEqual({ variant, hit: true });
        for (const line of NEGATED[kind] ?? [])
          expect({ line, hit: hits(kind, line) }).toEqual({ line, hit: false });
        for (const line of NOT_NEGATED[kind] ?? [])
          expect({ line, hit: hits(kind, line) }).toEqual({ line, hit: true });
      });

      it('no file has more claims than the shrinking baseline allows', () => {
        const over = Object.entries(counts[kind])
          .filter(([path, n]) => n > (BASELINE[kind][path] ?? 0))
          .map(([path, n]) => `${path}: ${n} (baseline ${BASELINE[kind][path] ?? 0})`);
        expect(over).toEqual([]);
      });

      it('every baseline count is current (the baseline only shrinks)', () => {
        const stale = Object.entries(BASELINE[kind])
          .filter(([path, n]) => (counts[kind][path] ?? 0) < n)
          .map(([path, n]) => `${path}: now ${counts[kind][path] ?? 0}, baseline ${n}`);
        expect(stale).toEqual([]);
      });
    });
  }
});
