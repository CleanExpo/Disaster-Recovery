/**
 * Guard test: Cyclone Alfred stays in March 2025, in South East Queensland and
 * northern New South Wales.
 *
 * On 29/12/2026 about 20 pages said Alfred was in March 2026 and three placed
 * it in Far North Queensland. Use src/lib/events/cyclone-alfred.ts for its
 * dates and figures.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../../next.config.mjs';
import { ALFRED_PAGE } from '../events/cyclone-alfred';

const ROOT = path.resolve(__dirname, '../../..');
const SCANNED = ['app', 'components', 'lib', 'src', 'public'];
const TEXT_FILE = /\.(tsx?|jsx?|mjs|json|mdx?|txt|xml|html)$/;

/** Correct sentences that put Alfred close to 2026. Quote them exactly. */
const CORRECT = [
  'Alfred (2025) and Cyclone Maila (2026)',
  'Alfred, TC Maila, and the 2026',
  'Did Alfred affect Far North Queensland?',
];

// Up to a few words, never past the end of a sentence or string.
const GAP = String.raw`(?:[\s(),:/&–—-]|<[^>]+>|\{' '\})+`;
const words = (max: number) => String.raw`(?:'s)?${GAP}(?:\w+(?:['’]\w+)?${GAP}){0,${max}}?`;
const WRONG = [
  // "Alfred in March 2026", "Alfred (early 2026)", "Alfred still claimable in 2026"
  new RegExp(String.raw`\bAlfred\b${words(8)}2026\b`, 'gi'),
  // "the March 2026 Alfred event"
  new RegExp(String.raw`\b2026${words(2)}Alfred\b`, 'gi'),
  // "Alfred FNQ", "Alfred made landfall in Far North Queensland"
  new RegExp(String.raw`\bAlfred\b${words(6)}(?:FNQ|Far North)\b`, 'gi'),
  // Written as if it just happened: "four weeks after Alfred"
  new RegExp(String.raw`\bweeks${GAP}(?:after|since)${GAP}(?:\w+${GAP}){0,3}?Alfred\b`, 'gi'),
  // It reached land in March, not February
  new RegExp(String.raw`\bAlfred\b${words(8)}(?:landfall|hit|struck)${words(10)}February\b`, 'gi'),
  // Old web addresses
  /alfred-(?:fnq|queensland-2026|2026)[\w-]*/gi,
];

function wrongAlfred(source: string): string[] {
  const text = CORRECT.reduce(
    (out, phrase) => out.replaceAll(phrase, ''),
    source
      .replace(/\s*\n\s*\*?\s*/g, ' ')
      .replace(/&[mn]dash;|\\u201[34]/g, '—')
      .replace(/&[lr]squo;|\\u2019/g, '’'),
  );
  // "Alfred (March 2025), Narelle (March 2026)" is correct: the nearer year is Alfred's.
  return WRONG.flatMap((pattern) => text.match(pattern) ?? []).filter(
    (hit) => !/\b2025\b.*2026/.test(hit),
  );
}

function walk(dir: string): string[] {
  if (!fs.existsSync(path.join(ROOT, dir))) return [];
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      return entry.name === '__tests__' || entry.name === 'node_modules' ? [] : walk(file);
    }
    return TEXT_FILE.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [file] : [];
  });
}

describe('Cyclone Alfred dates', () => {
  it.each([
    'Ex-TC Alfred in March 2026 brought rain',
    'Ex-Tropical Cyclone Alfred made landfall on the coast in\n                  late February 2026',
    'during the March 2026 Alfred event',
    'Is Alfred damage still claimable in 2026?',
    'TC Alfred &mdash; March 2026',
    'TC Alfred\\u2014March 2026',
    'more than four weeks after Alfred',
    'TC Alfred made landfall SE Queensland, late February 2025',
    'TC Alfred — FNQ 2026',
    "href: '/events/cyclone-alfred-fnq-2026'",
  ])('catches: %s', (text) => {
    expect(wrongAlfred(text)).not.toEqual([]);
  });

  it.each([
    'Alfred reached the mainland on 8 March 2025.',
    'Ex-Cyclone Alfred (2025) and Cyclone Maila (2026).',
    'Alfred (March 2025), Narelle (March 2026)',
    ALFRED_PAGE,
  ])('allows: %s', (text) => {
    expect(wrongAlfred(text)).toEqual([]);
  });

  it('no page, component or public file gives Alfred the wrong year or place', () => {
    const files = SCANNED.flatMap(walk);
    expect(files.length).toBeGreaterThan(500);
    const wrong = files.flatMap((file) =>
      wrongAlfred(fs.readFileSync(path.join(ROOT, file), 'utf8')).map((hit) => `${file}: ${hit}`),
    );
    expect(wrong).toEqual([]);
  });

  it('sends every old Alfred address straight to the one page', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    for (const source of [
      '/cyclone-alfred-2026',
      '/cyclone-alfred-queensland-2026',
      '/events/cyclone-alfred',
      '/events/cyclone-alfred-fnq-2026',
      '/events/ex-cyclone-alfred-recovery',
      '/ex-tc-alfred-insurance-claim',
    ]) {
      const match = redirects.find((redirect) => redirect.source === source);
      expect(match, source).toMatchObject({ destination: ALFRED_PAGE, permanent: true });
    }
  });
});
