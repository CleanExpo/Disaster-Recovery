/**
 * Scanner for guide-claims.test.ts (DR-1041). Kept apart from the test so the
 * baseline list can be produced from the same rules the test applies.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = join(__dirname, '..', '..', '..');
const GUIDES = join(ROOT, 'app', 'guides');

export type Kind =
  | 'billing'
  | 'response'
  | 'fee'
  | 'photo'
  | 'splice'
  | 'policy'
  | 'finance'
  | 'contract'
  | 'price';

export const PATTERNS: Record<Kind, RegExp[]> = {
  billing: [
    /\bwe\s+(?:bill|invoice)\b/i,
    /\bDisaster Recovery\b[^.]{0,60}\b(?:bills?|invoices?)\b/i,
    /\bwe provide (?:\w+ ){0,2}documentation\b/i,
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
    /\barrives? within\b/i,
    /\b\d+(?:\s?[–-]\s?\d+)?[- ]hour (?:on-?site )?response\b/i,
    /\binstantly (?:match|connect|dispatch|assign)/i,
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
    /\bhomeowner fee\b/i,
  ],
  photo: [
    /\bupload(?:ing|ed)?\b[^.]{0,80}\b(?:photos?|pictures?|images?|videos?)\b/i,
    /\b(?:photos?|pictures?|images?|videos?)\b[^.]{0,80}\bupload/i,
  ],
  splice: [/\bconfirmed for your area of\b/i],
  // Disaster Recovery gives no insurance advice (business-rules.md section 8),
  // so a page may not say what most policies cover or require.
  policy: [
    /\b(?:most|many|all|virtually all)\s+(?:australian\s+)?(?:(?:home|building|contents|and|insurance)\s+)*polic(?:y|ies)\b/i,
    /\bpolicies\s+(?:generally|typically|usually)\s+(?:require|cover|expect|include)\b/i,
    /\bduty to mitigate\b/i,
    /\bjeopardi[sz]e your claim\b/i,
  ],
  // The finance referral serves Australian businesses only (app/finance/page.tsx).
  finance: [/\bpayment plans?\b[^.]{0,20}\bavailable\b/i],
  contract: [/\byou control the process and the timeline\b/i, /\bformal contract with full terms\b/i],
  // No price source exists in the repo for these bands.
  price: [/\b(?:a few thousand dollars|tens of thousands)\b/i],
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
  policy: {
    bad: 'Most Australian home and contents insurance policies cover burst pipes.',
    good: 'Check your policy or ask your insurer about what is covered.',
  },
  finance: {
    bad: 'Payment plans are available through Equipped Commercial Finance.',
    good: 'Businesses may be able to apply for finance through a referral.',
  },
  contract: {
    bad: 'You control the process and the timeline, with a formal contract with full terms.',
    good: 'Ask your contractor for a written scope of works.',
  },
  price: {
    bad: 'Minor cleanup may start from a few thousand dollars and run to tens of thousands.',
    good: 'Your contractor quotes the full scope of works.',
  },
};

// Wordings a review planted that an earlier version of the patterns let through.
export const VARIANTS: Partial<Record<Kind, string[]>> = {
  billing: ['We provide comprehensive claims documentation.'],
  response: ['Contractors arrive within 2 hours.', 'NRPG instantly matches you. A 2–4 hour on-site response is standard.'],
  fee: ['Disaster Recovery charges a $500 homeowner fee.'],
  photo: ['Upload pictures with your claim.'],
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

/**
 * End of the object literal that opens at `open` (a '{'), skipping braces inside
 * string and template literals. Matching braces, not a formatted '\n};', so an
 * indented or reformatted metadata block cannot swallow the FAQ text after it.
 */
function closingBrace(src: string, open: number): number {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      for (i++; i < src.length && src[i] !== ch; i++) if (src[i] === '\\') i++;
    } else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i;
  }
  return -1;
}

/** The page text a reader or search engine sees as claims: no metadata export, no titles. */
export function claimText(src: string): string {
  let text = src;
  const start = text.indexOf('export const metadata');
  if (start !== -1) {
    const open = text.indexOf('{', start);
    const end = open === -1 ? -1 : closingBrace(text, open);
    text = text.slice(0, start) + (end === -1 ? '' : text.slice(end + 1));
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

/**
 * A relative path with forward slashes, whatever the platform separator. The
 * baseline is written that way and the primary dev host is Windows
 * (dev-environment.md section 1).
 */
export function toPosix(path: string, separator: string = sep): string {
  return path.split(separator).join('/');
}

/** Every guide page, as its path and scanned claim text. */
export function guideFiles(): { path: string; text: string }[] {
  return pages(GUIDES).map((full) => ({
    path: toPosix(relative(ROOT, full)),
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
