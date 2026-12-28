import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import LocationServicePageComponent from '../../../components/location-service-page-simple';
import { LocationServiceGenerator } from '../../../lib/location-service-generator';

vi.mock('next/navigation', () => ({
  usePathname: () => '/locations/sydney/mascot/water-damage-restoration',
}));

const SERVICES = [
  'water-damage-restoration',
  'fire-damage-restoration',
  'storm-damage-repairs',
  'mould-remediation',
  'flood-recovery',
  'emergency-restoration',
];

/** A customer sign-off such as "- Jane D., Mascot". */
const SIGN_OFF = /[-–—]\s*[A-Z][a-z]+ [A-Z]\.,/;

/**
 * Testimonials must be real and verifiable (.claude/rules/compliance.md
 * section 2), so a location page may not build one from the suburb name.
 */
describe('location service pages', () => {
  it.each(SERVICES)('%s carries no customer quote', (service) => {
    const data = LocationServiceGenerator.generateLocationServicePage('sydney', service, 'Mascot');
    expect(data.content).not.toHaveProperty('testimonial');

    const html = renderToStaticMarkup(<LocationServicePageComponent data={data} />);
    expect(html).toContain('Mascot');
    expect(html).not.toMatch(SIGN_OFF);
  });
});
