/**
 * DR-1034: the guide template must not make claims of its own.
 *
 * About 260 pages render this template. Before this guard it printed a
 * hard-coded "last reviewed" date on every page that passed none (45 pages,
 * some of which record a different date elsewhere), and it described a team
 * as a Person with professional qualifications chosen from the page category.
 * A date or a credential shown to a visitor has to come from the page itself.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../AntigravityNavbar', () => ({ AntigravityNavbar: () => null }));
vi.mock('../AntigravityFooter', () => ({ AntigravityFooter: () => null }));
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

import { AgGuidePageTemplate, guideHeroImage } from '../AgGuidePageTemplate';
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
  const match = html.match(/<script[^>]*id="guide-article-schema"[^>]*>([\s\S]*?)<\/script>/);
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

describe('AgGuidePageTemplate review date is a calendar day', () => {
  const withTz = (tz: string, fn: () => void) => {
    const prev = process.env.TZ;
    process.env.TZ = tz;
    try {
      fn();
    } finally {
      process.env.TZ = prev;
    }
  };

  it('shows the day the page records for readers west of UTC', () => {
    withTz('America/Los_Angeles', () => {
      const { html, article } = render({ lastReviewed: '2026-04-09' });
      expect(html).toContain('9 April 2026');
      expect(html).not.toContain('8 April 2026');
      expect(html).toContain('Last reviewed April 2026');
      expect(article.dateModified).toBe('2026-04-09');
    });
  });

  it('keeps the month of a first-of-month review for readers west of UTC', () => {
    withTz('America/Los_Angeles', () => {
      const { html } = render({ lastReviewed: '2026-05-01' });
      expect(html).toContain('Last reviewed May 2026');
      expect(html).not.toContain('April 2026');
    });
  });

  it('turns a written date into an ISO day in the machine-readable places', () => {
    const { html, article } = render({ lastReviewed: '23 April 2026' });
    expect(article.dateModified).toBe('2026-04-23');
    expect(html).toContain('dateTime="2026-04-23"');
    expect(html).toContain('23 April 2026');
  });

  it('shows no date at all for a value that is not a real day', () => {
    for (const bad of ['2026-02-30', '   ', 'soon', '31 June 2026']) {
      const { html, article } = render({ lastReviewed: bad });
      expect(html).not.toMatch(/Last reviewed/i);
      expect(html).not.toContain('Invalid Date');
      expect(article).not.toHaveProperty('dateModified');
    }
  });
});

describe('AgGuidePageTemplate claim sentence destinations', () => {
  const SENTENCE = 'Lodge a claim and a qualified local NRPG contractor will contact you.';
  const count = (href: string) => render({ cta: { text: 'Go', href } }).html.split(SENTENCE).length - 1;

  it('counts the claim form and its start page, with query, fragment or trailing slash', () => {
    for (const href of ['/claim', '/claim/', '/claim?service=flood', '/claim#form', '/claim/start']) {
      expect(count(href)).toBe(2);
    }
  });

  it('does not count other pages under /claim', () => {
    for (const href of ['/claim/abc/support', '/claim/../contact', '/claims', '/claim/start/x']) {
      expect(count(href)).toBe(0);
    }
  });
});

describe('AgGuidePageTemplate hero image', () => {
  it('does not read wind into window', () => {
    expect(guideHeroImage('', 'Window leak repairs')).not.toContain('storm');
    expect(guideHeroImage('', 'Wind damage to roofs')).toContain('storm');
    expect(guideHeroImage('', 'After the winds')).toContain('storm');
  });

  it('ignores an override that is not a site path', () => {
    const { html } = render({ category: 'Fire', heroImage: 'missing.webp' });
    expect(html).not.toContain('src="missing.webp"');
    expect(html).toContain('hero-fire-damage.webp');
    expect(render({ heroImage: '/images/custom.webp' }).html).toContain('src="/images/custom.webp"');
  });
});

describe('AgGuidePageTemplate related guides', () => {
  it('shows at most six cards so no final card sits alone', () => {
    const relatedGuides = Array.from({ length: 7 }, (_, i) => ({ title: `Guide ${i}`, href: `/g/${i}` }));
    const { html } = render({ relatedGuides });
    expect(html.match(/class="ag-guide-related-card"/g)).toHaveLength(6);
    expect(html).toContain('data-count="6"');
  });
});

describe('AgGuidePageTemplate structured data', () => {
  it('renders JSON-LD as plain script tags React owns, not next/script', () => {
    const { html } = render({ faqs: [{ question: 'Q?', answer: 'A.' }] });
    expect(html).toMatch(/<script[^>]*type="application\/ld\+json"[^>]*id="guide-article-schema"/);
    expect(html).toMatch(/<script[^>]*id="guide-faq-schema"/);
  });

  it('escapes a closing script tag inside the data', () => {
    const { html, article } = render({ title: 'Mould </script><b>x' });
    expect(article.headline).toBe('Mould </script><b>x');
    expect(html).not.toContain('Mould </script>');
  });
});

describe('guide styles', () => {
  const css = readFileSync(join(process.cwd(), 'src/styles/antigravity-design-system.css'), 'utf8');

  it('keeps the related-guides heading clear of the sticky header', () => {
    expect(css).toMatch(/\.ag-guide-related\s*\{[^}]*scroll-margin-top:\s*140px/);
  });

  it('gives headings, text and links in dark sections a light colour of their own', () => {
    for (const sel of ['h2', 'h3', 'h4', 'p', 'li', 'a']) {
      expect(css).toContain(`.ag-guide-section--dark .ag-prose ${sel}`);
    }
  });
});
