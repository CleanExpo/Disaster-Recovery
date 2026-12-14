/**
 * DR-1034: the guide template must not make claims of its own.
 *
 * About 260 pages render this template. Before this guard it printed a
 * hard-coded "last reviewed" date on every page that passed none (45 pages,
 * some of which record a different date elsewhere), and it described a team
 * as a Person with professional qualifications chosen from the page category.
 * A date or a credential shown to a visitor has to come from the page itself.
 */

import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../AntigravityNavbar', () => ({ AntigravityNavbar: () => null }));
vi.mock('../AntigravityFooter', () => ({ AntigravityFooter: () => null }));
vi.mock('next/script', () => ({
  default: ({ id, children }: { id: string; children: ReactNode }) => (
    <script id={id} type="application/ld+json">
      {children}
    </script>
  ),
}));
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

import { AgGuidePageTemplate } from '../AgGuidePageTemplate';
import {
  WATER_DAMAGE_AUTHOR,
  INSURANCE_GUIDE_AUTHOR,
  FIRE_DAMAGE_AUTHOR,
  MOULD_AUTHOR,
} from '@/lib/guide-authors';

function render(props: Partial<Parameters<typeof AgGuidePageTemplate>[0]> = {}) {
  const html = renderToStaticMarkup(
    <AgGuidePageTemplate
      category="Insurance"
      title="How to document fire damage for insurance"
      cta={{ text: 'Lodge a claim', href: '/claim' }}
      {...props}
    />,
  );
  const match = html.match(/<script id="guide-article-schema"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw new Error('Article schema not rendered');
  const article = JSON.parse(match[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
  return { html, article };
}

describe('AgGuidePageTemplate review date', () => {
  it('shows no review date and no dateModified when the page passes none', () => {
    const { html, article } = render();
    expect(html).not.toMatch(/Last reviewed/i);
    expect(article).not.toHaveProperty('dateModified');
  });

  it('shows the date the page passes, in both places', () => {
    const { html, article } = render({ lastReviewed: '2026-04-09' });
    expect(html).toMatch(/Last reviewed/);
    expect(html).toContain('9 April 2026');
    expect(article.dateModified).toBe('2026-04-09');
  });
});

describe('AgGuidePageTemplate author', () => {
  it('credits an organisation, with no job title or credentials, when the page names no author', () => {
    const { html, article } = render();
    expect(article.author['@type']).toBe('Organization');
    expect(article.author).not.toHaveProperty('jobTitle');
    expect(article.author).not.toHaveProperty('hasCredential');
    const authorRow = html.match(/<strong>Author:<\/strong>([\s\S]*?)<\/div>/)?.[1] ?? '';
    expect(authorRow).not.toMatch(/IICRC|certified|adviser|specialist|technician/i);
  });

  it('credits every editorial-team record as an organisation even when a page passes it', () => {
    for (const record of [WATER_DAMAGE_AUTHOR, INSURANCE_GUIDE_AUTHOR, FIRE_DAMAGE_AUTHOR, MOULD_AUTHOR]) {
      const { article } = render({ author: record });
      expect(article.author).toEqual({
        '@type': 'Organization',
        name: record.name,
        url: record.url,
      });
    }
  });

  it('publishes a person only when the record says Person, with only what it supplies', () => {
    const { article } = render({
      author: { type: 'Person', name: 'Jane Citizen', jobTitle: 'Editor', url: 'https://disasterrecovery.com.au/about' },
    });
    expect(article.author).toEqual({
      '@type': 'Person',
      name: 'Jane Citizen',
      jobTitle: 'Editor',
      url: 'https://disasterrecovery.com.au/about',
    });
  });

  it('never shows a job title or credentials for a record that is not a person', () => {
    const { html, article } = render({
      author: { name: 'Some Team', jobTitle: 'Certified Specialist', credentials: ['IICRC WRT'] },
    });
    expect(article.author).toEqual({ '@type': 'Organization', name: 'Some Team' });
    const authorRow = html.match(/<strong>Author:<\/strong>([\s\S]*?)<\/div>/)?.[1] ?? '';
    expect(authorRow).not.toMatch(/Certified|IICRC/);
  });
});

describe('AgGuidePageTemplate claim sentence', () => {
  const SENTENCE = 'Lodge a claim and a qualified local NRPG contractor will contact you.';

  it('shows the claim-form sentence beside a link to the claim form', () => {
    const { html } = render({ cta: { text: 'Lodge a claim', href: '/claim' } });
    expect(html.split(SENTENCE).length - 1).toBe(2);
  });

  it('does not show it beside a link that goes anywhere else', () => {
    for (const href of ['/contractor', '/contact', '/claims-guide']) {
      const { html } = render({ cta: { text: 'Go', href } });
      expect(html).not.toContain(SENTENCE);
    }
  });
});

describe('AgGuidePageTemplate section anchors', () => {
  it('gives every section its own id when two headings slug the same', () => {
    const { html } = render({
      sections: [
        { heading: 'Drying & Dehumidifying', body: 'one' },
        { heading: 'Drying / Dehumidifying', body: 'two' },
      ],
    });
    const ids = [...html.matchAll(/<section id="(section-[^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(['section-drying-dehumidifying', 'section-drying-dehumidifying-2']);
    const hrefs = [...html.matchAll(/href="#(section-[^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(ids);
  });
});
