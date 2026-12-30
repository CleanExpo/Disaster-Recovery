/**
 * The Brisbane and national flood pages publish only claims with a source.
 *
 * 30/12/2026. The national page said every insurer was accepted, quoted an
 * 87% saving and unsourced prices, and named a United States register. The
 * Brisbane page's code described a local business with a Brisbane address,
 * although Disaster Recovery is a contractor network. guide-claims.test.ts
 * counts such claims in page source across the site; this test reads the two
 * finished pages, including their metadata and structured data, and allows none.
 */

import type { Metadata } from 'next';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/components/antigravity/AntigravityNavbar', () => ({ AntigravityNavbar: () => null }));
vi.mock('@/components/antigravity/AntigravityFooter', () => ({ AntigravityFooter: () => null }));
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));
// next/script renders nothing on the server in a test; print it so it is checked.
vi.mock('next/script', () => ({
  default: (props: { type?: string; dangerouslySetInnerHTML?: { __html: string } }) => (
    <script type={props.type} dangerouslySetInnerHTML={props.dangerouslySetInnerHTML} />
  ),
}));

import BrisbanePage, {
  metadata as brisbaneMetadata,
} from '../../../app/flood-damage-restoration-brisbane/page';
import NationalPage, {
  metadata as nationalMetadata,
} from '../../../app/services/flood-damage-restoration/page';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';
import { KINDS, countHits } from './guide-claims-scan';

function read(page: ReactElement, metadata: Metadata) {
  const html = renderToStaticMarkup(page);
  const schemas = [
    ...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
  ].map((m) => m[1]);
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');
  return { visible, schemas, all: [visible, ...schemas, JSON.stringify(metadata)].join('\n') };
}

const PAGES = [
  // The only dollar figure is the Queensland licensing threshold, cited to the QBCC.
  { name: 'Brisbane', ...read(<BrisbanePage />, brisbaneMetadata), dollars: ['$3,300'] },
  { name: 'national', ...read(<NationalPage />, nationalMetadata), dollars: [] as string[] },
];

describe.each(PAGES)('$name flood page', ({ visible, schemas, all, dollars }) => {
  it.each(KINDS)('makes no unsupported %s claim', (kind) => {
    expect(countHits(kind, all)).toBe(0);
  });

  it('quotes no price or percentage without a source', () => {
    expect([...new Set(all.match(/\$\s?\d[\d,]*/g) ?? [])]).toEqual(dollars);
    expect(all).not.toMatch(/\d\s?(?:%|per ?cent)/i);
  });

  it('promises no fast dispatch, drying time or unnamed credential', () => {
    expect(all).not.toMatch(/\bdeploy\w*|\bhealth-certified\b|\bhospital-grade\b/i);
    expect(all).not.toMatch(/\b\d+\s?(?:to|–|-)\s?\d+ (?:days|weeks)\b/i);
  });

  it('describes a service, not a local business with premises', () => {
    const joined = schemas.join('\n');
    expect(joined).toContain('"@type":"Service"');
    expect(joined).not.toMatch(/HowTo|LocalBusiness|ProfessionalService|PostalAddress/);
  });

  it('carries the founder-approved call-out fee wording unchanged', () => {
    expect(visible).toContain(CALLOUT_FEE_EXPLAINER);
  });

  it('says who does the work', () => {
    expect(visible.replace(/\s+/g, ' ')).toContain(
      'Disaster Recovery does not do this work itself.',
    );
  });
});

describe('Brisbane flood page', () => {
  it('lets the keep-or-replace table wrap, so phones show the advice column', () => {
    // mobile-responsive.css sets white-space: nowrap !important on every table.
    expect(renderToStaticMarkup(<BrisbanePage />)).toContain('<tbody style="white-space:normal">');
  });
});
