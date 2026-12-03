import { describe, expect, it } from 'vitest';
import { generateMetadata, generateStaticParams } from '../page';
import { getSuburb, getSuburbSlugs, suburbCities, validServices } from '@/lib/suburb-utils';

// app/layout.tsx wraps every page title in this template.
const TEMPLATE_SUFFIX = ' | Disaster Recovery';
const MAX_RENDERED_TITLE = 60;

type Meta = {
  title: string;
  description: string;
  openGraph?: { title?: string; description?: string; images?: { alt?: string; url?: string }[] };
};

async function metaFor(city: string, slug: string[]): Promise<Meta> {
  return (await generateMetadata({ params: Promise.resolve({ city, slug }) })) as Meta;
}

function problems(path: string, meta: Meta): string[] {
  const found: string[] = [];
  const rendered = `${meta.title}${TEMPLATE_SUFFIX}`;
  if (meta.title === 'Page Not Found') found.push(`${path}: resolved to Page Not Found`);
  if (rendered.length > MAX_RENDERED_TITLE) {
    found.push(`${path}: rendered title is ${rendered.length} chars: "${rendered}"`);
  }
  if (/NRPG/i.test(meta.title)) found.push(`${path}: title names NRPG: "${meta.title}"`);
  const fields = {
    title: meta.title,
    description: meta.description,
    'openGraph.title': meta.openGraph?.title ?? '',
    'openGraph.description': meta.openGraph?.description ?? '',
    'openGraph.image.alt': meta.openGraph?.images?.[0]?.alt ?? '',
    'openGraph.image.url': decodeURIComponent(meta.openGraph?.images?.[0]?.url ?? ''),
  };
  for (const [field, value] of Object.entries(fields)) {
    if (/emergency\W+emergency/i.test(value)) {
      found.push(`${path}: ${field} repeats Emergency: "${value}"`);
    }
  }
  return found;
}

describe('location page metadata', () => {
  it('gives every city-service page a short title without a doubled word or NRPG', async () => {
    const params = await generateStaticParams();
    expect(params.length).toBeGreaterThanOrEqual(90);
    const found: string[] = [];
    for (const { city, slug } of params) {
      found.push(...problems(`/locations/${city}/${slug.join('/')}`, await metaFor(city, slug)));
    }
    expect(found).toEqual([]);
  });

  it('gives every suburb-service page a short title without a doubled word or NRPG', async () => {
    let pages = 0;
    const found: string[] = [];
    for (const city of suburbCities) {
      for (const suburb of getSuburbSlugs(city)) {
        for (const service of validServices) {
          pages += 1;
          const path = `/locations/${city}/${suburb}/${service}`;
          found.push(...problems(path, await metaFor(city, [suburb, service])));
        }
      }
    }
    expect(pages).toBeGreaterThanOrEqual(1000);
    expect(found).toEqual([]);
  });

  it('keeps the suburb and the full service name whenever they fit', async () => {
    const found: string[] = [];
    for (const city of suburbCities) {
      for (const suburb of getSuburbSlugs(city)) {
        const suburbName = getSuburb(city, suburb)?.name ?? '';
        for (const service of validServices) {
          const serviceTitle = service
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
          const { title } = await metaFor(city, [suburb, service]);
          const path = `/locations/${city}/${suburb}/${service}`;
          if (!title.includes(suburbName)) found.push(`${path}: no suburb in "${title}"`);
          const fits = `${serviceTitle} ${suburbName}`.length + TEMPLATE_SUFFIX.length;
          if (fits <= MAX_RENDERED_TITLE && !title.includes(serviceTitle)) {
            found.push(`${path}: "${serviceTitle}" fits but was dropped: "${title}"`);
          }
        }
      }
    }
    expect(found).toEqual([]);
  });

  it('gives no two location pages the same title', async () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    const record = (path: string, title: string) => {
      const other = seen.get(title);
      if (other) clashes.push(`"${title}" on ${other} and ${path}`);
      seen.set(title, path);
    };
    for (const { city, slug } of await generateStaticParams()) {
      record(`/locations/${city}/${slug.join('/')}`, (await metaFor(city, slug)).title);
    }
    for (const city of suburbCities) {
      for (const suburb of getSuburbSlugs(city)) {
        for (const service of validServices) {
          const meta = await metaFor(city, [suburb, service]);
          record(`/locations/${city}/${suburb}/${service}`, meta.title);
        }
      }
    }
    expect(clashes).toEqual([]);
  });

  it('keeps the city and service in the title so each page stays distinct', async () => {
    const meta = await metaFor('sunshine-coast', ['water-damage-restoration']);
    expect(meta.title).toContain('Water Damage');
    expect(meta.title).toContain('Sunshine Coast');
    const suburb = await metaFor('sydney', ['haymarket', 'emergency-restoration']);
    expect(suburb.title).toContain('Emergency Restoration');
    expect(suburb.title).toContain('Haymarket');
  });
});
