import { notFound } from 'next/navigation';
import Script from 'next/script';
import { LocationServiceGenerator } from '../../../../lib/location-service-generator';
import LocationServicePageComponent from '../../../../components/location-service-page-simple';
import {
  getSuburb,
  getSuburbSlugs,
  suburbCities,
  validServices,
  cityStateMap,
} from '@/lib/suburb-utils';
import { NAP } from '@/lib/constants';
import { getVideoForService } from '../../../../data/seo/video-config';

const BASE_URL = NAP.url;

// Build FAQPage JSON-LD from generator FAQ data
function buildFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// Build ProfessionalService JSON-LD for suburb-service pages
function buildLocalBusinessSchema(
  city: string,
  cityTitle: string,
  state: string,
  serviceTitle: string,
  suburbName?: string,
) {
  const locationName = suburbName ? `${suburbName}, ${cityTitle}` : cityTitle;
  const slug = suburbName ? `${city}/${suburbName.toLowerCase().replace(/\s+/g, '-')}` : city;

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${BASE_URL}/locations/${slug}/#localbusiness`,
    name: `${NAP.name} ${locationName}`,
    url: `${BASE_URL}/locations/${slug}`,
    description: `24/7 emergency ${serviceTitle.toLowerCase()} in ${locationName}. IICRC-certified contractor network for water damage, fire damage, mould, and storm restoration.`,
    image: NAP.ogImage,
    priceRange: NAP.priceRange,
    areaServed: {
      '@type': suburbName ? 'Place' : 'City',
      name: suburbName || cityTitle,
      ...(suburbName ? { containedInPlace: { '@type': 'City', name: cityTitle } } : {}),
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: suburbName || cityTitle,
      addressRegion: state,
      addressCountry: 'AU',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    parentOrganization: {
      '@id': `${BASE_URL}/#organization`,
    },
  };
}

const validCities = [
  'sydney',
  'melbourne',
  'brisbane',
  'perth',
  'adelaide',
  'darwin',
  'hobart',
  'canberra',
  'newcastle',
  'wollongong',
  'gold-coast',
  'sunshine-coast',
  'geelong',
  'townsville',
  'cairns',
];

// ISR config — long-tail suburb pages build on first request, then cache as static.
// Pre-built pages refresh every 24h.
export const dynamicParams = true;
export const revalidate = 86400;

// Pre-build the 90 high-priority city-service pages at build time.
// The 1,062 suburb-service pages are deferred to first-request (ISR) to keep
// peak build memory under the Vercel container ceiling (was OOM'ing at ~20 min
// when all 1,152 routes were pre-built simultaneously). Suburb pages still
// pre-render on first crawler visit and serve as static thereafter.
export async function generateStaticParams() {
  const params: { city: string; slug: string[] }[] = [];

  // City-service pages (15 cities × 6 services = 90 pages)
  for (const city of validCities) {
    for (const service of validServices) {
      params.push({ city, slug: [service] });
    }
  }

  // Suburb-service pages: deferred to ISR. Build on first request via
  // dynamicParams + revalidate. To pre-build a specific suburb at build time
  // (e.g. for a campaign), append it here explicitly.
  // Reference: 177 suburbs × 6 services = 1,062 routes available via ISR.
  // suburbCities and getSuburbSlugs(city) still drive runtime resolution
  // through the validation block below.
  void suburbCities;
  void getSuburbSlugs;

  return params;
}

// app/layout.tsx adds ' | Disaster Recovery' (20 characters) to every title.
// Keep this page's part to 40 so the full title stays at 60 or fewer.
const MAX_PAGE_TITLE = 40;

const shortServiceTitles: Record<string, string> = {
  'water-damage-restoration': 'Water Damage',
  'fire-damage-restoration': 'Fire Damage',
  'storm-damage-repairs': 'Storm Damage',
  'emergency-restoration': 'Restoration',
};

// "Emergency Restoration" already starts with the word: strip it so callers
// can add "Emergency" once without doubling it.
function withoutEmergency(serviceTitle: string): string {
  return serviceTitle.replace(/^emergency\s+/i, '');
}

// The first title that fits, most descriptive first. places runs from the
// most specific (suburb) to the widest (city). The full service name is kept
// in preference to the city: the short service name is the last resort.
function buildLocationTitle(service: string, serviceTitle: string, places: string[]): string {
  const shortTitle = shortServiceTitles[service] ?? serviceTitle;
  const where = places.join(' ');
  const candidates = [
    `Emergency ${withoutEmergency(serviceTitle)} ${where}`,
    `${serviceTitle} ${where}`,
    `${serviceTitle} ${places[0]}`,
    `${shortTitle} ${where}`,
    `${shortTitle} ${places[0]}`,
  ];
  return candidates.find((t) => t.length <= MAX_PAGE_TITLE) ?? candidates[candidates.length - 1];
}

// Generate metadata for SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; slug: string[] }>;
}) {
  const { city, slug } = await params;

  if (slug.length === 1) {
    // City-service page: /locations/sydney/water-damage-restoration
    return generateCityServiceMetadata(city, slug[0]);
  }

  if (slug.length === 2) {
    // Suburb-service page: /locations/sydney/haymarket/water-damage-restoration
    return generateSuburbServiceMetadata(city, slug[0], slug[1]);
  }

  return { title: 'Page Not Found', description: 'The requested page could not be found.' };
}

function generateCityServiceMetadata(city: string, service: string) {
  if (!validCities.includes(city) || !(validServices as readonly string[]).includes(service)) {
    return { title: 'Page Not Found', description: 'The requested page could not be found.' };
  }

  const cityTitle = city
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const serviceTitle = service
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const title = buildLocationTitle(service, serviceTitle, [cityTitle]);
  const coreService = withoutEmergency(serviceTitle);

  return {
    title,
    description: `Emergency ${coreService.toLowerCase()} in ${cityTitle}. IICRC-certified contractors respond as quickly as possible. Available 24/7.`,
    keywords: `${service}, ${city}, emergency restoration, disaster recovery, 24 hour service`,
    alternates: {
      canonical: `https://disasterrecovery.com.au/locations/${city}/${service}`,
    },
    openGraph: {
      title,
      description: `Emergency ${coreService.toLowerCase()} in ${cityTitle} — IICRC-certified contractors respond as quickly as possible. Available 24/7.`,
      type: 'website',
      images: [
        {
          url: `https://disasterrecovery.com.au/api/og?title=${encodeURIComponent(`Emergency ${coreService}`)}&city=${encodeURIComponent(cityTitle)}&service=${encodeURIComponent(service)}`,
          width: 1200,
          height: 630,
          alt: `Emergency ${coreService} in ${cityTitle} - Disaster Recovery`,
        },
      ],
    },
  };
}

function generateSuburbServiceMetadata(city: string, suburbSlug: string, service: string) {
  const suburbData = getSuburb(city, suburbSlug);

  if (!suburbData || !(validServices as readonly string[]).includes(service)) {
    return { title: 'Page Not Found', description: 'The requested page could not be found.' };
  }

  const cityTitle = city.charAt(0).toUpperCase() + city.slice(1);
  const suburbName = suburbData.name;
  const serviceTitle = service
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const state = cityStateMap[city] || 'AU';

  const riskPhrase =
    suburbData.riskFactors.length > 0
      ? ` High-risk area for ${suburbData.riskFactors
          .slice(0, 2)
          .map((r) => r.replace(/-/g, ' '))
          .join(' and ')}.`
      : '';
  const title = buildLocationTitle(service, serviceTitle, [suburbName, cityTitle]);
  const coreService = withoutEmergency(serviceTitle);

  return {
    title,
    description: `Emergency ${coreService.toLowerCase()} in ${suburbName}, ${cityTitle}. IICRC-certified contractors respond as quickly as possible.${riskPhrase}`,
    keywords: `${service}, ${suburbName}, ${cityTitle}, ${state}, emergency restoration, disaster recovery, 24 hour service`,
    alternates: {
      canonical: `https://disasterrecovery.com.au/locations/${city}/${suburbSlug}/${service}`,
    },
    openGraph: {
      title,
      description: `Emergency ${coreService.toLowerCase()} in ${suburbName}, ${cityTitle} — IICRC-certified contractors respond as quickly as possible. Available 24/7.`,
      type: 'website',
      images: [
        {
          url: `https://disasterrecovery.com.au/api/og?title=${encodeURIComponent(`Emergency ${coreService}`)}&city=${encodeURIComponent(`${suburbName}, ${cityTitle}`)}&service=${encodeURIComponent(service)}`,
          width: 1200,
          height: 630,
          alt: `Emergency ${coreService} in ${suburbName}, ${cityTitle} - Disaster Recovery`,
        },
      ],
    },
  };
}

export default async function LocationServicePage({
  params,
}: {
  params: Promise<{ city: string; slug: string[] }>;
}) {
  const { city, slug } = await params;

  let pageData;
  let suburbName: string | undefined;
  let service: string;

  if (slug.length === 1) {
    service = slug[0];
    if (!validCities.includes(city) || !(validServices as readonly string[]).includes(service)) {
      notFound();
    }
    pageData = LocationServiceGenerator.generateLocationServicePage(city, service);
  } else if (slug.length === 2) {
    const [suburbSlug, svc] = slug;
    service = svc;
    const suburbData = getSuburb(city, suburbSlug);
    if (!suburbData || !(validServices as readonly string[]).includes(service)) {
      notFound();
    }
    suburbName = suburbData.name;
    pageData = LocationServiceGenerator.generateLocationServicePage(
      city,
      service,
      suburbName,
      undefined,
      suburbData,
    );
  } else {
    notFound();
  }

  const cityTitle = city
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const serviceTitle = service
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const state = cityStateMap[city] || 'AU';

  // FAQPage schema — all data is trusted static content from LocationServiceGenerator
  const faqSchema = pageData.faqs?.length > 0 ? buildFAQSchema(pageData.faqs) : null;

  // LocalBusiness schema — suburb-aware for geo-targeting
  const localBusinessSchema = buildLocalBusinessSchema(
    city,
    cityTitle,
    state,
    serviceTitle,
    suburbName,
  );

  // Video — auto-matched by service category (only renders if status === 'live')
  const serviceVideo = getVideoForService(service);

  return (
    <>
      {faqSchema && (
        <Script
          id="location-faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <Script
        id="location-localbusiness-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <LocationServicePageComponent data={pageData} video={serviceVideo || null} />
    </>
  );
}
