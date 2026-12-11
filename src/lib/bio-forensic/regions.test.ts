import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { BIO_REGIONS, getRegion, visibleAreaNames } from './regions';
import { buildRegionServiceSchema } from '@/components/services/BioForensicRegionPage';

const component = readFileSync(path.join(process.cwd(), 'src/components/services/BioForensicRegionPage.tsx'), 'utf8');

function regionText(slug: (typeof BIO_REGIONS)[number]['slug']): string {
  const r = getRegion(slug);
  return [r.title, r.description, r.heroSubtitle, ...r.setting, r.reach, ...r.groups.flatMap((g) => [g.label, ...g.places])].join('\n');
}

describe('bio-forensic regional pages', () => {
  it('covers the four target regions', () => {
    expect(BIO_REGIONS.map((r) => r.slug).sort()).toEqual(['brisbane', 'gold-coast', 'sunshine-coast', 'toowoomba']);
  });

  it('gives each region a unique title, description and opening paragraph', () => {
    for (const key of ['title', 'description', 'heroSubtitle'] as const) {
      const values = BIO_REGIONS.map((r) => r[key]);
      expect(new Set(values).size).toBe(values.length);
    }
    const openings = BIO_REGIONS.map((r) => r.setting[0]);
    expect(new Set(openings).size).toBe(openings.length);
  });

  it('shares no suburb between regions, so each page lists its own places', () => {
    const seen = new Map<string, string>();
    for (const r of BIO_REGIONS) {
      for (const place of r.groups.flatMap((g) => g.places)) {
        expect(seen.get(place), `${place} listed on ${seen.get(place)} and ${r.slug}`).toBeUndefined();
        seen.set(place, r.slug);
      }
    }
  });

  it('builds a Service schema whose areaServed matches the visible area list exactly', () => {
    for (const r of BIO_REGIONS) {
      const schema = buildRegionServiceSchema(r);
      expect(schema['@type']).toBe('Service');
      const names = schema.areaServed.map((a) => a.name);
      expect(names).toEqual(visibleAreaNames(r));
      expect(names[0]).toBe(r.council);
      expect(schema.url).toBe(`https://disasterrecovery.com.au/services/biohazard-cleaning/${r.slug}`);
    }
  });

  it('emits no FAQPage markup', () => {
    expect(component).not.toMatch(/FAQPage/);
    for (const slug of BIO_REGIONS.map((r) => r.slug)) {
      const page = readFileSync(path.join(process.cwd(), 'app/services/biohazard-cleaning', slug, 'page.tsx'), 'utf8');
      expect(page).not.toMatch(/FAQPage/);
    }
  });

  it('states no response times, staff numbers, years, job counts, testimonials or CARSI', () => {
    const banned = /\b(within \d+|\d+\s*(minutes?|hours?|years?|staff|technicians|jobs)|years of experience|testimonial|CARSI|guarantee|fastest|lowest price)\b/i;
    for (const r of BIO_REGIONS) {
      expect(regionText(r.slug)).not.toMatch(banned);
    }
    expect(component).not.toMatch(/CARSI/i);
  });

  it('quotes no price in copy: figures come from the pricing config', () => {
    expect(component).not.toMatch(/\$\s?\d/);
    for (const r of BIO_REGIONS) expect(regionText(r.slug)).not.toMatch(/\$\s?\d/);
  });

  it('uses no emoji', () => {
    for (const r of BIO_REGIONS) expect(regionText(r.slug)).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
