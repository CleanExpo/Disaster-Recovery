/**
 * Every fixed link on a public page must lead to a page that exists.
 *
 * A crawl on 28/12/2026 found 446 links to missing pages, mostly breadcrumbs
 * pointing at section addresses such as /guides/cost-guides that have child
 * pages but no page of their own.
 */

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import nextConfig from '../../../next.config.mjs';
import { getCategoryBySlug } from '../../data/gmb-categories';
import { SECTION_PATHS, hasOwnPage } from '../section-paths.mjs';
import { getSuburb, suburbsByCity, validCities, validServices } from '../suburb-utils';

const ROOT = path.resolve(__dirname, '../../..');

/** Mock-data pages. Do not add to this list: fix the link instead. */
const EXCLUDED = ['app/api/', 'app/demo/', 'app/search/'];

const SCANNED = [
  'app',
  'components',
  'src/components/antigravity',
  'src/components/auth',
  'src/components/seo',
  'src/components/LandingHeader.tsx',
];

function walk(target: string): string[] {
  const absolute = path.join(ROOT, target);
  if (fs.statSync(absolute).isFile()) return [target];
  return fs
    .readdirSync(absolute, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory() ? walk(`${target}/${entry.name}`) : [`${target}/${entry.name}`],
    );
}

const routes = walk('app')
  .filter((file) => /\/(page|route)\.(tsx|ts|jsx|js)$/.test(`/${file}`))
  .map((file) => {
    const segments = path
      .dirname(file)
      .split('/')
      .slice(1)
      .filter((segment) => !/^\(.*\)$/.test(segment));
    return `/${segments.join('/')}`;
  });
const staticRoutes = new Set(routes);
const publicFiles = new Set(walk('public').map((file) => file.replace(/^public/, '')));
const dynamicRoutes = routes
  .filter((route) => route.includes('['))
  .map(
    (route) =>
      new RegExp(`^${route.replace(/\[\.\.\.[^\]]+\]/g, '.+').replace(/\[[^\]]+\]/g, '[^/]+')}$`),
  );

/** /locations/[city]/[...slug] matches anything, but the page returns 404 for unknown values. */
function isLocationPage(link: string): boolean {
  const [, city, ...slug] = link.split('/').filter(Boolean);
  const service = slug.at(-1) ?? '';
  if (!(validServices as readonly string[]).includes(service)) return false;
  if (slug.length === 1) return validCities.includes(city);
  return slug.length === 2 && Boolean(getSuburb(city, slug[0]));
}

function matchesDynamicRoute(link: string): boolean {
  if (/^\/locations\/[^/]+\/./.test(link)) return isLocationPage(link);
  // The dynamic service routes also return 404 for unknown addresses.
  if (link.startsWith('/services/')) return Boolean(getCategoryBySlug(link.slice(10)));
  return dynamicRoutes.some((pattern) => pattern.test(link));
}

async function redirectSources(): Promise<RegExp[]> {
  const redirects = (await nextConfig.redirects?.()) ?? [];
  return redirects.map(
    ({ source }: { source: string }) =>
      new RegExp(`^${source.replace(/\/:\w+\*/g, '(/.*)?').replace(/:\w+/g, '[^/]+')}$`),
  );
}

function fixedLinks(file: string): string[] {
  const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
  // href="/x", href: '/x', link: '/x'. A template literal with ${...} is skipped.
  return [...source.matchAll(/\b(?:href|link)\s*[:=]\s*\{?\s*(["'`])(\/[^"'`$?#\s]*)(?=\1|[?#])/g)]
    .map((match) => match[2].replace(/\/$/, '') || '/')
    .filter((link) => !link.startsWith('/api'));
}

describe('internal link targets', () => {
  it('has no link to a missing page', async () => {
    const redirects = await redirectSources();
    const missing = SCANNED.flatMap(walk)
      .filter((file) => /\.tsx?$/.test(file) && !file.includes('__tests__'))
      .filter((file) => !EXCLUDED.some((prefix) => file.startsWith(prefix)))
      .flatMap((file) => fixedLinks(file).map((link) => ({ file, link })))
      .filter(
        ({ link }) =>
          !staticRoutes.has(link) &&
          !publicFiles.has(link) &&
          !matchesDynamicRoute(link) &&
          !redirects.some((pattern) => pattern.test(link)),
      )
      .map(({ file, link }) => `${link} in ${file}`);

    expect(missing).toEqual([]);
  });

  it('rejects location addresses that return 404', () => {
    expect(matchesDynamicRoute('/locations/sydney/water-damage-restoration')).toBe(true);
    expect(matchesDynamicRoute('/locations/sydney/not-a-service')).toBe(false);
    expect(matchesDynamicRoute('/locations/sydney/not-a-suburb/flood-recovery')).toBe(false);
  });

  it('rejects service addresses that return 404', () => {
    expect(matchesDynamicRoute('/services/storm-damage-repair')).toBe(false);
    expect(matchesDynamicRoute('/services/water-damage/flood')).toBe(false);
  });

  it('does not link to a section address that only redirects', () => {
    const indirect = SCANNED.flatMap(walk)
      .filter((file) => /\.tsx?$/.test(file) && !file.includes('__tests__'))
      .flatMap((file) =>
        fixedLinks(file)
          .filter((link) => Object.hasOwn(SECTION_PATHS, link))
          .map((link) => `${link} in ${file}`),
      );

    expect(indirect).toEqual([]);
  });
});

describe('section paths', () => {
  it('covers every guide, pricing and location folder that has no page', () => {
    const folders = new Set(
      [...staticRoutes]
        .filter((route) => /^\/(guides|pricing|property|standards)\//.test(route))
        .flatMap((route) => {
          const segments = route.split('/').filter(Boolean).slice(0, -1);
          return segments.map((_, index) => `/${segments.slice(0, index + 1).join('/')}`);
        }),
    );
    const uncovered = [...folders].filter(
      (folder) => !staticRoutes.has(folder) && !Object.hasOwn(SECTION_PATHS, folder),
    );
    expect(uncovered).toEqual([]);
  });

  it('never hides a real page and always lands on one', () => {
    for (const [source, destination] of Object.entries(SECTION_PATHS)) {
      expect(staticRoutes.has(source), `${source} now has a page`).toBe(false);
      expect(staticRoutes.has(destination as string), `${destination} is missing`).toBe(true);
    }
  });

  it('treats every fixed location page as a real page', () => {
    const fixed = [...staticRoutes].filter((r) => r.startsWith('/locations') && !r.includes('['));
    expect(fixed.filter((route) => !hasOwnPage(route))).toEqual([]);
  });

  it('knows which location addresses have pages', () => {
    const suburb = [...suburbsByCity.sydney.keys()][0];
    expect(hasOwnPage(`/locations/sydney/${suburb}`)).toBe(false);
    expect(hasOwnPage(`/locations/sydney/${suburb}/${validServices[0]}`)).toBe(true);
    for (const service of validServices) {
      expect(hasOwnPage(`/locations/darwin/${service}`)).toBe(true);
    }
    expect(hasOwnPage('/locations/darwin')).toBe(false);
    expect(hasOwnPage('/locations/sydney')).toBe(true);
    expect(hasOwnPage('/guides')).toBe(true);
  });
});
