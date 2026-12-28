/**
 * Location pages may not promise a response time or insurer approval.
 *
 * No job records back an arrival time, and no insurer has approved Disaster
 * Recovery (.claude/rules/compliance.md sections 1-2). The contractor confirms
 * timing. This checks the rendered copy, which guide-claims.test.ts cannot see.
 */

import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { LocationServiceGenerator } from '../../../lib/location-service-generator';
import { getLocationSections } from '@/lib/content-sections/location-sections';
import { serviceFAQs, defaultServiceFAQs } from '@/lib/location-content/service-faqs';
import { getSuburb, getSuburbSlugs, suburbCities, validServices } from '@/lib/suburb-utils';

const PROMISES = [
  /\b\d+(?:\s?[–-]\s?\d+)?[- ]minutes?\b/i,
  /\bwithin (?:minutes|hours|the hour)\b/i,
  /\bapproved provider\b/i,
  /\binsurer will accept\b/i,
  /\bno additional charges?\b/i,
  /\bsatisfaction guarantee\b/i,
];

function expectNoPromise(text: string) {
  for (const pattern of PROMISES) expect(text).not.toMatch(pattern);
}

describe('location page response claims', () => {
  it.each([...validServices])('makes no promise on any suburb page for %s', (service) => {
    let pages = 0;
    for (const city of suburbCities) {
      for (const slug of getSuburbSlugs(city)) {
        const suburb = getSuburb(city, slug);
        const page = LocationServiceGenerator.generateLocationServicePage(
          city,
          service,
          suburb!.name,
          undefined,
          suburb!,
        );
        expect(page).not.toBeNull();
        expectNoPromise(JSON.stringify(page));
        pages += 1;
      }
    }
    expect(pages).toBeGreaterThan(100);
  });

  it('makes no promise in service FAQs', () => {
    for (const faqs of [...Object.values(serviceFAQs), defaultServiceFAQs]) {
      expectNoPromise(JSON.stringify(faqs('Sydney', 'Haymarket')));
    }
  });

  it('makes no promise on city pages', () => {
    const sections = getLocationSections({ city: 'Sydney', state: 'NSW' });
    const html = sections.map((s) => renderToStaticMarkup(<>{s.body}</>)).join(' ');
    expect(html).toContain('confirms timing');
    expectNoPromise(html);
  });
});
