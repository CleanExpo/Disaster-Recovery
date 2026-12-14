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

  it('uses the author a page passes, as a Person, with what the page supplies', () => {
    const { article } = render({
      author: { name: 'Jane Citizen', jobTitle: 'Editor', url: 'https://disasterrecovery.com.au/about' },
    });
    expect(article.author['@type']).toBe('Person');
    expect(article.author.name).toBe('Jane Citizen');
    expect(article.author.jobTitle).toBe('Editor');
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
