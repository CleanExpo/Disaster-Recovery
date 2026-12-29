/**
 * Section addresses that have child pages but no page of their own.
 *
 * Breadcrumbs, breadcrumb schema and old links all point at these parents
 * (for example /guides/cost-guides). Each one maps to the closest real page.
 *
 * Used by next.config.mjs (redirects) and by the breadcrumb code, so it stays
 * plain JavaScript. If you build a real page at one of these addresses, delete
 * its line here: a redirect would otherwise hide the new page.
 * `src/lib/__tests__/internal-link-targets.test.ts` fails if the two overlap.
 *
 * @type {Record<string, string>}
 */
export const SECTION_PATHS = {
  // Guide sections
  '/guides/biohazard': '/guides',
  '/guides/certifications': '/guides',
  '/guides/commercial': '/guides',
  '/guides/compliance': '/guides',
  '/guides/cost-guides': '/cost',
  '/guides/emergency-guides': '/guides/emergency',
  '/guides/fire-smoke': '/guides/fire-damage',
  '/guides/floor-coverings': '/guides',
  '/guides/guides': '/guides',
  '/guides/iicrc': '/guides',
  '/guides/industry-problems': '/guides',
  '/guides/insurance-guides': '/guides/insurance',
  '/guides/professional': '/guides',
  '/guides/property': '/guides',
  '/guides/services': '/services',

  // Guide city folders
  '/guides/locations': '/locations',
  '/guides/locations/adelaide': '/locations/adelaide',
  '/guides/locations/brisbane': '/locations/brisbane',
  '/guides/locations/cairns': '/locations/qld',
  '/guides/locations/canberra': '/locations/act',
  '/guides/locations/darwin': '/locations/nt',
  '/guides/locations/gold-coast': '/locations/gold-coast',
  '/guides/locations/innisfail': '/locations/qld',
  '/guides/locations/mackay': '/locations/qld',
  '/guides/locations/melbourne': '/locations/melbourne',
  '/guides/locations/newcastle': '/locations/newcastle',
  '/guides/locations/perth': '/locations/perth',
  '/guides/locations/port-douglas': '/locations/qld',
  '/guides/locations/sunshine-coast': '/locations/qld',
  '/guides/locations/sydney': '/locations/sydney',
  '/guides/locations/townsville': '/locations/qld',
  '/guides/locations/wollongong': '/locations/nsw',

  // Cities with service pages but no city page: send people to the state page
  '/locations/cairns': '/locations/qld',
  '/locations/canberra': '/locations/act',
  '/locations/darwin': '/locations/nt',
  '/locations/geelong': '/locations/vic',
  '/locations/hobart': '/locations/tas',
  '/locations/sunshine-coast': '/locations/qld',
  '/locations/townsville': '/locations/qld',
  '/locations/wollongong': '/locations/nsw',

  // Pricing city folders
  '/pricing/adelaide': '/pricing',
  '/pricing/brisbane': '/pricing',
  '/pricing/canberra': '/pricing',
  '/pricing/gold-coast': '/pricing',
  '/pricing/melbourne': '/pricing',
  '/pricing/newcastle': '/pricing',
  '/pricing/perth': '/pricing',
  '/pricing/sunshine-coast': '/pricing',
  '/pricing/sydney': '/pricing',
  '/pricing/wollongong': '/pricing',

  // Other folders
  '/property': '/services',
  '/standards': '/guides',
};

/** Services offered at /locations/<city>/<service>. Must match validServices in suburb-utils. */
const LOCATION_SERVICES = [
  'water-damage-restoration',
  'fire-damage-restoration',
  'storm-damage-repairs',
  'mould-remediation',
  'flood-recovery',
  'emergency-restoration',
];

/** State folders: every page under /locations/<state>/ is a real page. */
const STATES = ['act', 'nsw', 'nt', 'qld', 'sa', 'tas', 'vic', 'wa'];

/**
 * True when the address has a page of its own, so a breadcrumb may link to it.
 *
 * @param {string} path
 * @returns {boolean}
 */
export function hasOwnPage(path) {
  if (Object.hasOwn(SECTION_PATHS, path)) return false;
  // Suburbs have service pages only: /locations/<city>/<suburb>/<service>.
  const segments = path.split('/').filter(Boolean);
  if (segments[0] === 'locations' && segments.length === 3 && !STATES.includes(segments[1])) {
    return LOCATION_SERVICES.includes(segments[2]);
  }
  return true;
}
