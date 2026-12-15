/**
 * Guard test: no page passes a hero subtitle that stops mid-sentence.
 *
 * DR-1028 (founder ruling, 15/12/2026): 27 guide pages showed a cut-off line
 * under the title, such as "Expert answers and solutions for". The subtitle
 * also becomes the description in the page's Article JSON-LD. The lines were
 * removed; the guide template falls back to "Guide on <title>". This test stops
 * a subtitle that ends on a joining word, or a trailing comma, coming back.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it, expect } from 'vitest';

const ROOT = join(__dirname, '..', '..', '..');
const SCAN_DIRS = ['app', 'src'];
const SKIP = new Set(['node_modules', '.next', '__tests__']);

// A word that cannot end a sentence or phrase.
const DANGLING = new Set([
  'a',
  'about',
  'an',
  'and',
  'as',
  'at',
  'by',
  'for',
  'from',
  'in',
  'into',
  'of',
  'on',
  'or',
  'our',
  'the',
  'their',
  'to',
  'with',
  'your',
]);

// subtitle="..." or subtitle: '...' or subtitle={"..."}, single-line literals only.
const SUBTITLE = /\bsubtitle\s*[=:]\s*\{?\s*(["'`])([^"'`\n]*)\1/g;

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) sourceFiles(full, out);
    else if (/\.(tsx?|jsx?)$/.test(name)) out.push(full);
  }
  return out;
}

function danglingSubtitle(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.endsWith(',')) return true;
  const last = trimmed.split(/\s+/).pop()?.toLowerCase() ?? '';
  return DANGLING.has(last);
}

describe('hero subtitles', () => {
  it('recognises a cut-off subtitle and passes a complete one', () => {
    expect(danglingSubtitle('Expert answers and solutions for')).toBe(true);
    expect(danglingSubtitle('ARPC pool, two-peril lodgement, and dispute rights for')).toBe(true);
    expect(danglingSubtitle('What to do in the first hour,')).toBe(true);
    expect(danglingSubtitle('What to do in the first hour after a flood')).toBe(false);
  });

  it('no page passes a subtitle that stops mid-sentence', () => {
    const offenders: string[] = [];
    let scanned = 0;
    for (const dir of SCAN_DIRS) {
      for (const file of sourceFiles(join(ROOT, dir))) {
        const src = readFileSync(file, 'utf8');
        for (const match of src.matchAll(SUBTITLE)) {
          scanned += 1;
          if (danglingSubtitle(match[2])) {
            offenders.push(`${relative(ROOT, file)}: "${match[2]}"`);
          }
        }
      }
    }
    // Positive control: the scan must reach real subtitles, or an empty list proves nothing.
    expect(scanned).toBeGreaterThan(50);
    expect(offenders).toEqual([]);
    // The scan reads every source file in app/ and src/ inside the test body, so the
    // default 5s limit fails it on a loaded machine (DR-1043: 6.0s at load average 20).
  }, 60_000);
});
