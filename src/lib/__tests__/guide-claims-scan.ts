/**
 * Scanner for guide-claims.test.ts (DR-1041). Kept apart from the test so the
 * baseline list can be produced from the same rules the test applies.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..', '..');
const GUIDES = join(ROOT, 'app', 'guides');

export type Kind = 'billing' | 'response' | 'fee' | 'photo' | 'splice';

export const PATTERNS: Record<Kind, RegExp[]> = {
  billing: [
    /\bwe\s+(?:bill|invoice)\b/i,
    /\bDisaster Recovery\b[^.]{0,60}\b(?:bills?|invoices?)\b/i,
    /\bwe provide (?:full )?(?:claims )?documentation\b/i,
    /\bdocumentation we provide\b/i,
  ],
  response: [
    /24\/7/,
    /\b24 hours a day\b/i,
    /\b7 days a week\b/i,
    /\bwithin (?:minutes|hours|the hour)\b/i,
    /\bwithin \d+(?:\s?[–-]\s?\d+)? minutes\b/i,
    /\b(?:begins?|starts?|commences?) immediately\b/i,
    /\b(?:a|around|round)[- ]the[- ]clock\b/i,
    /\bdispatched within\b/i,
  ],
  fee: [
    /\$\s?550\b/,
    /\$\s?2,?200\b/,
    /\$\s?2,?750\b/,
    /\bplatform fee\b/i,
    /\bcontractor credit\b/i,
    /\bheld in trust\b/i,
    /\bheld for contractor\b/i,
    /\binitial commitment\b/i,
  ],
  photo: [
    /\bupload(?:ing|ed)?\b[^.]{0,80}\b(?:photos?|images?|videos?)\b/i,
    /\b(?:photos?|images?|videos?)\b[^.]{0,80}\bupload/i,
  ],
  splice: [/\bconfirmed for your area of\b/i],
};

// One known-bad and one clean line per kind: a pattern that matches neither
// way proves nothing.
export const CONTROLS: Record<Kind, { bad: string; good: string }> = {
  billing: {
    bad: 'Through Disaster Recovery, we bill you directly.',
    good: 'Your IICRC-certified contractor bills you directly.',
  },
  response: {
    bad: 'Contractors respond 24/7 and work begins immediately.',
    good: 'The contractor confirms timing for your area.',
  },
  fee: {
    bad: 'A $550 platform fee plus a $2,200 contractor credit held in trust.',
    good: 'That fee is set by the contractor, not by Disaster Recovery.',
  },
  photo: {
    bad: 'Upload photos of the damage when you lodge your claim.',
    good: 'Keep your photos on your phone to show the contractor.',
  },
  splice: {
    bad: 'Tarping can begin as soon as a contractor is confirmed for your area of the contractor arriving.',
    good: 'The contractor confirms timing for your area once they accept the job.',
  },
};

export const KINDS = Object.keys(PATTERNS) as Kind[];

function pages(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) pages(full, out);
    else if (name === 'page.tsx') out.push(full);
  }
  return out;
}

/** The page text a reader or search engine sees as claims: no metadata export, no titles. */
function claimText(src: string): string {
  let text = src;
  const start = text.indexOf('export const metadata');
  if (start !== -1) {
    const end = text.indexOf('\n};', start);
    text = text.slice(0, start) + (end === -1 ? '' : text.slice(end + 3));
  }
  return text
    .split('\n')
    .filter((line) => !/^\s*title\s*[=:]/.test(line))
    .join('\n')
    .replace(/\\u2014/g, '—')
    .replace(/\\u2013/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–');
}

export function hits(kind: Kind, text: string): boolean {
  return PATTERNS[kind].some((re) => re.test(text));
}

/** Every guide page, as its path and scanned claim text. */
export function guideFiles(): { path: string; text: string }[] {
  return pages(GUIDES).map((full) => ({
    path: relative(ROOT, full),
    text: claimText(readFileSync(full, 'utf8')),
  }));
}

/** Guide pages that carry each kind of claim. */
export function offendersByKind(): Record<Kind, string[]> {
  const files = guideFiles();
  return Object.fromEntries(
    KINDS.map((kind) => [kind, files.filter((f) => hits(kind, f.text)).map((f) => f.path)]),
  ) as Record<Kind, string[]>;
}
