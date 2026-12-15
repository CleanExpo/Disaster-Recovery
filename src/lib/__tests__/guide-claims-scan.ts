/**
 * Scanner for guide-claims.test.ts (DR-1041, widened in DR-1043). Kept apart
 * from the test so the baseline can be produced from the same rules the test
 * applies.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = join(__dirname, '..', '..', '..');

/**
 * Where customer-facing copy lives. Pages under app/, plus the shared
 * components, content sections and generators that pages render text from
 * (city and location copy is built in src/lib and lib/, not in page.tsx).
 * API routes are not copy and are left out.
 */
export const SCAN_ROOTS = [
  'app',
  'components',
  'src/components',
  'src/lib/content-sections',
  'src/lib/location-content',
  'src/lib/gbp',
  'src/lib/seo',
  'src/lib/dynamic-content-generator.ts',
  'lib/location-service-generator.ts',
  'data/seo',
];

/**
 * Folders left out wherever they sit. Not copy: API routes and tests.
 * Not homeowner-facing: signed-in portals and dashboards, contractor surfaces
 * (contractors do pay Disaster Recovery a platform fee and do upload photos,
 * business-rules.md section 2), demos and pitch decks, and generic UI widgets.
 */
export const SKIP_DIRS = new Set([
  'api',
  '__tests__',
  'node_modules',
  'admin',
  'dashboard',
  'portal',
  'client-portal',
  'contractor-portal',
  'partner-portal',
  'contractor',
  'demo',
  'premium-demo',
  'r6-demo',
  'workflow-demo',
  'pitch',
  'ui',
  'mobile',
  'settings',
  'audit',
  'auth',
  'api-docs',
]);

export type Kind =
  'billing' | 'response' | 'fee' | 'photo' | 'splice' | 'policy' | 'finance' | 'contract' | 'price';

export const PATTERNS: Record<Kind, RegExp[]> = {
  billing: [
    /\bwe(?:'ll| will| can| then)?\s+(?:bill|invoice)\b/i,
    /\bDisaster Recovery\b[^.]{0,60}\b(?:bills?|invoices?)\b/i,
    /\bbilled (?:directly )?(?:by|through) (?:us|Disaster Recovery)\b/i,
    /\bwe provide (?:\w+ ){0,2}documentation\b/i,
    /\bdocumentation we provide\b/i,
  ],
  response: [
    /24\/7/,
    /\b24 hours a day\b/i,
    /\b7 days a week\b/i,
    /\bday or night\b/i,
    /\bwithin (?:minutes|hours|the hour)\b/i,
    /\bwithin \d+(?:\s?[–-]\s?\d+)? (?:minutes|hours?)\b/i,
    /\bin under an hour\b/i,
    /\b(?:begins?|starts?|commences?) immediately\b/i,
    /\b(?:a|around|round)[- ]the[- ]clock\b/i,
    /\bdispatched within\b/i,
    /\barrives? within\b/i,
    /\b\d+(?:\s?[–-]\s?\d+)?[- ](?:hour|minute) (?:on-?site )?response\b/i,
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
  contract: [
    /\byou control the process and the timeline\b/i,
    /\bformal contract with full terms\b/i,
  ],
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
  billing: [
    'We provide comprehensive claims documentation.',
    "We'll invoice your insurer once the job is done.",
    'The work is billed directly by Disaster Recovery.',
    'Disaster Recovery does not bill you up front; we bill your insurer.',
  ],
  response: [
    'Contractors arrive within 2 hours.',
    'NRPG instantly matches you. A 2–4 hour on-site response is standard.',
    'Call us day or night.',
    'A contractor can be with you in under an hour.',
    'Expect a 60-minute response.',
  ],
  fee: ['Disaster Recovery charges a $500 homeowner fee.'],
  photo: ['Upload pictures with your claim.'],
};

// Sentences that state the business rule and must not count as a claim.
export const NEGATED: Partial<Record<Kind, string[]>> = {
  billing: [
    'Disaster Recovery does not bill you; your contractor bills you directly.',
    'Disaster Recovery never invoices homeowners.',
    "Disaster Recovery doesn't bill your insurer.",
  ],
};

export const KINDS = Object.keys(PATTERNS) as Kind[];

/** A negation right before the verb the billing pattern ends on. */
const NEGATION_BEFORE_VERB =
  /\b(?:not|never|no longer|doesn't|don't|won't|cannot|can't)\s+(?:directly\s+|ever\s+)?$/i;
const BILLING_VERB = /\b(?:bills?|invoices?)\b/gi;

/**
 * True when this one billing match denies the claim ("Disaster Recovery does
 * not bill you"). Scoped to the match: another, un-negated match in the same
 * sentence still counts.
 */
function negated(kind: Kind, match: string): boolean {
  if (kind !== 'billing') return false;
  // The first verb belongs to the subject the pattern names; a later one
  // ("...; your contractor bills you") belongs to someone else.
  const first = [...match.matchAll(BILLING_VERB)][0];
  if (!first || first.index === undefined) return false;
  return NEGATION_BEFORE_VERB.test(match.slice(0, first.index));
}

/** Number of claim matches of this kind in the text, across every pattern. */
export function countHits(kind: Kind, text: string): number {
  let count = 0;
  for (const re of PATTERNS[kind]) {
    const global = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    for (const m of text.matchAll(global)) if (!negated(kind, m[0])) count++;
  }
  return count;
}

export function hits(kind: Kind, text: string): boolean {
  return countHits(kind, text) > 0;
}

function isCopyFile(name: string): boolean {
  return (
    /\.(?:ts|tsx)$/.test(name) &&
    !/\.(?:test|spec)\.(?:ts|tsx)$/.test(name) &&
    !name.endsWith('.d.ts')
  );
}

function walk(full: string, out: string[]): string[] {
  if (!existsSync(full)) return out;
  if (statSync(full).isFile()) {
    if (isCopyFile(full)) out.push(full);
    return out;
  }
  for (const name of readdirSync(full)) {
    if (SKIP_DIRS.has(name)) continue;
    walk(join(full, name), out);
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

/**
 * The text a reader or search engine sees as claims: everything except the
 * `metadata` export, which DR-1038 owns. Only a real export at the start of a
 * line is stripped, so a comment that mentions it cannot hide page text.
 * Visible titles and headings are scanned: a claim in a heading is still a claim.
 */
export function claimText(src: string): string {
  let text = src;
  const found = /^export const metadata\b/m.exec(text);
  if (found) {
    const start = found.index;
    const open = text.indexOf('{', start);
    const end = open === -1 ? -1 : closingBrace(text, open);
    text = text.slice(0, start) + (end === -1 ? '' : text.slice(end + 1));
  }
  return text
    .replace(/\\u2014/g, '—')
    .replace(/\\u2013/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–');
}

/**
 * A relative path with forward slashes, whatever the platform separator. The
 * baseline is written that way and the primary dev host is Windows
 * (dev-environment.md section 1).
 */
export function toPosix(path: string, separator: string = sep): string {
  return path.split(separator).join('/');
}

/** Every scanned copy file, as its path and scanned claim text. */
export function copyFiles(): { path: string; text: string }[] {
  const all: string[] = [];
  for (const root of SCAN_ROOTS) walk(join(ROOT, root), all);
  return [...new Set(all)].sort().map((full) => ({
    path: toPosix(relative(ROOT, full)),
    text: claimText(readFileSync(full, 'utf8')),
  }));
}

export type Counts = Record<Kind, Record<string, number>>;

/** Claim counts per kind and file; files with none are left out. */
export function countsByKind(files = copyFiles()): Counts {
  const out = {} as Counts;
  for (const kind of KINDS) {
    out[kind] = {};
    for (const f of files) {
      const n = countHits(kind, f.text);
      if (n > 0) out[kind][f.path] = n;
    }
  }
  return out;
}
