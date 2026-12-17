/**
 * DR-1042: a dark section must give its text a light colour.
 *
 * .ag-prose sets dark text on headings, paragraphs, lists and links. In a section
 * with background: 'dark' that left dark blue links on dark blue (1.53 to 1) on
 * /pricing, /cost and /how-it-works, and near-black questions (1.07 to 1) on
 * /for-business/property-managers.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';

vi.mock('../AntigravityNavbar', () => ({ AntigravityNavbar: () => null }));
vi.mock('../AntigravityFooter', () => ({ AntigravityFooter: () => null }));
vi.mock('next/image', () => ({ default: () => null }));

import { AgContentPageTemplate } from '../AgContentPageTemplate';

function proseClasses(background?: 'light' | 'dark'): string[] {
  const html = renderToStaticMarkup(
    <AgContentPageTemplate
      hero={{ title: 'Title', subtitle: 'Subtitle', gradient: 'none', icon: null }}
      cta={{ text: 'Lodge a claim', href: '/claim' }}
      sections={[{ heading: 'Heading', body: <p>Body</p>, background }]}
    />,
  );
  return (/class="(ag-prose[^"]*)"/.exec(html)?.[1] ?? '').split(' ');
}

describe('dark sections on the content and guide templates', () => {
  it('marks the text of a dark section, and only that one', () => {
    expect(proseClasses('dark')).toEqual(['ag-prose', 'ag-prose--dark']);
    expect(proseClasses('light')).toEqual(['ag-prose']);
    expect(proseClasses()).toEqual(['ag-prose']);
  });

  it('gives every tag that .ag-prose colours dark a light colour', () => {
    const css = readFileSync(
      join(process.cwd(), 'src/styles/antigravity-design-system.css'),
      'utf8',
    ).replace(/\/\*[\s\S]*?\*\//g, '');
    const coloured = [
      ...css.matchAll(/^\.ag-prose ((?:[a-z0-9]+ )*[a-z0-9]+)(?::hover)? \{([^}]*)\}/gm),
    ]
      // A tag with a background of its own does not sit on the dark section.
      .filter((m) => /(^|[\s;])color:/.test(m[2]) && !/background:/.test(m[2]))
      .map((m) => m[1]);
    expect(coloured).toEqual(
      expect.arrayContaining(['h2', 'h3', 'h4', 'p', 'a', 'li', 'table td']),
    );

    const light = [...css.matchAll(/^([^{}@]+)\{\s*color: var\(--ag-surface-white\);[^}]*\}/gm)]
      .flatMap((m) => m[1].split(','))
      .map((s) => s.trim());
    for (const section of ['.ag-prose.ag-prose--dark', '.ag-guide-section--dark .ag-prose']) {
      expect(light).toContain(section);
      for (const tag of new Set(coloured)) {
        expect(light).toContain(`${section} ${tag}`);
      }
    }
  });
});
