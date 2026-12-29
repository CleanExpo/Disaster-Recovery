import { Metadata } from 'next';
import Script from 'next/script';
import { Droplets } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { NAP } from '@/lib/constants';
import { AlfredSummary } from '@/components/events/AlfredSummary';
import { ALFRED_CLAIM_ANSWER, ALFRED_CLAIM_QUESTION } from '@/lib/events/cyclone-alfred';

export const metadata: Metadata = {
  title: 'Flood Damage Restoration Sunshine Coast | IICRC Category 3 Specialists',
  description:
    'Professional flood damage restoration across the Sunshine Coast. IICRC-certified Category 3 specialists for Noosa River, Maroochy River, and Mooloolah River flooding. Canal estate specialists. Lodge your claim 24/7.',
  keywords:
    'flood damage restoration sunshine coast, flood damage sunshine coast, noosa river flooding, maroochy river flooding, mooloolah river flooding, alfred flood sunshine coast, canal estate flooding sunshine coast, category 3 flood sunshine coast',
  openGraph: {
    title: 'Flood Damage Restoration Sunshine Coast | IICRC Category 3 Specialists',
    description:
      'Professional flood damage restoration across the Sunshine Coast. IICRC-certified Category 3 specialists for Noosa River, Maroochy River, and Mooloolah River flooding. Canal estate specialists. Lodge your claim 24/7.',
    images: [
      {
        url: `${NAP.url}/api/og?title=Flood+Damage+Restoration&city=Sunshine+Coast&service=flood-damage-restoration`,
        width: 1200,
        height: 630,
      },
    ],
    type: 'website',
  },
  alternates: {
    canonical: `${NAP.url}/flood-damage-restoration-sunshine-coast`,
  },
};

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${NAP.url}/flood-damage-restoration-sunshine-coast/#localbusiness`,
  name: `${NAP.name} Sunshine Coast`,
  url: `${NAP.url}/flood-damage-restoration-sunshine-coast`,
  description:
    'IICRC-certified Category 3 flood damage restoration contractors serving all Sunshine Coast and Noosa Shire suburbs. Noosa River, Maroochy River, and Mooloolah River inundation specialists. Full decontamination, structural drying, and insurance documentation.',
  image: NAP.ogImage,
  priceRange: NAP.priceRange,
  areaServed: {
    '@type': 'City',
    name: 'Sunshine Coast',
    containedInPlace: { '@type': 'State', name: 'Queensland' },
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Sunshine Coast',
    addressRegion: 'QLD',
    addressCountry: 'AU',
  },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00',
    closes: '23:59',
  },
  parentOrganization: { '@id': `${NAP.url}/#organization` },
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Flood Damage Restoration Sunshine Coast',
  provider: {
    '@type': 'Organization',
    name: NAP.name,
    '@id': `${NAP.url}/#organization`,
  },
  areaServed: { '@type': 'City', name: 'Sunshine Coast' },
  serviceType: 'Flood Damage Restoration',
  description:
    'Professional flood damage restoration on the Sunshine Coast. Services include Category 3 decontamination, structural drying, contents pack-out, mould prevention, canal estate drainage assessment, and insurance claims documentation.',
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: ALFRED_CLAIM_QUESTION,
      acceptedAnswer: {
        '@type': 'Answer',
        text: ALFRED_CLAIM_ANSWER,
      },
    },
    {
      '@type': 'Question',
      name: 'Is canal estate flooding covered by home insurance?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Cover depends on your policy. Flood, storm and storm surge can be treated separately, so check your product disclosure statement or ask your insurer how it treats rising canal water.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is Category 3 contamination and why does it matter for Sunshine Coast flood damage?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'IICRC S500:2025 classifies floodwater that has mixed with sewage overflow, overland stormwater, or other contaminated sources as Category 3 — the highest contamination category. Category 3 flood restoration requires full PPE for all workers, structural opening of affected cavities, antimicrobial treatment of all wet materials, and rigorous air quality testing before reinstatement. Standard water damage contractors are not equipped for Category 3 work — our network uses IICRC-certified restorers specifically trained for contaminated flood scenarios.',
      },
    },
    {
      '@type': 'Question',
      name: 'How much does flood damage restoration cost on the Sunshine Coast?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Flood damage restoration on the Sunshine Coast ranges from $5,000–$20,000 for minor ground-floor flooding (carpet removal, structural drying, antimicrobial treatment) to $15,000–$60,000 for Category 2–3 inundation of a full ground floor requiring wall cavity opening and full reinstatement. Properties with multi-trade recovery scopes — structural, electrical, plumbing, flooring, and painting — can reach $40,000–$150,000 or more. Our platform requires a $2,750 initial commitment ($550 platform fee plus $2,200 contractor credit) to begin emergency make-safe and drying.',
      },
    },
  ],
};

export default function FloodDamageRestorationSunshineCoastPage() {
  return (
    <>
      {/* All schema data below is trusted static content — safe to inject */}
      <Script
        id="fdsc-localbusiness"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <Script
        id="fdsc-service"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <Script
        id="fdsc-faq"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <AgGuidePageTemplate
        category="Flood Damage"
        title="Flood Damage Restoration Sunshine Coast"
        subtitle="IICRC-certified Category 3 flood damage restoration across the Sunshine Coast and Noosa Shire. Noosa River, Maroochy River, and canal estate specialists."
        gradient="linear-gradient(135deg, #0F2942 0%, #01579B 100%)"
        icon={<Droplets className="h-10 w-10" />}
        lastReviewed="2026-04-09"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Flood Damage', href: '/services/water-damage' },
          { label: 'Sunshine Coast' },
        ]}
        sections={[
          {
            heading: 'Ex-TC Alfred Flooding — Sunshine Coast',
            body: <AlfredSummary area="sunshine-coast" />,
          },
          {
            heading: 'Canal Estate Flooding and Category 3 Contamination Risk',
            body: (
              <>
                <p>
                  The Sunshine Coast&apos;s canal estate precincts — Kawana Waters, Bokarina,
                  Wurtulla, and Birtinya — present a specific flood restoration challenge. Canal
                  water levels rise during sustained rainfall events, inundating properties that
                  sit at or near canal height. Unlike river flooding which recedes as catchments
                  drain, canal estate flooding can persist as long as the broader waterway system
                  remains elevated.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  If stormwater or sewer overflow mixes with the floodwater entering a property, it can
                  be Category 3 contamination under IICRC S500:2025 — the most serious classification,
                  requiring full decontamination protocols rather than standard drying procedures.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  Category 3 restoration involves:
                </p>
                <ul style={{ marginTop: '0.75rem', paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Full PPE for all restoration workers throughout the decontamination phase
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Opening of all affected wall cavities to inspect and treat concealed wet
                    framing, insulation, and internal linings
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Antimicrobial treatment of all surfaces that contacted Category 3 water
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Air quality testing before any wall reinstatement to confirm mould risk
                    has been addressed
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Detailed documentation of the contamination source and treatment methodology
                    for insurance purposes
                  </li>
                </ul>
                <p style={{ marginTop: '1rem' }}>
                  If a previous contractor treated your flood-affected property as Category 1
                  (clean water) when the source was actually Category 3, mould growth behind
                  walls or in subfloor cavities may now be present. We provide reassessment
                  and remediation for these scenarios.
                </p>
              </>
            ),
          },
          {
            heading: 'Areas We Cover',
            body: (
              <>
                <p>
                  Our contractor network covers all flood-affected areas across the Sunshine
                  Coast LGA and Noosa Shire.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Noosa River corridor:</strong> Noosa Heads, Noosaville, Tewantin,
                  Cooroibah, Lake Cootharaba, Boreen Point, Peregian Beach
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Maroochy River corridor:</strong> Maroochydore, Cotton Tree, Buderim,
                  Yandina, Bli Bli, Nambour, Eudlo, Palmwoods, Woombye
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Mooloolah River and coastal:</strong> Mooloolaba, Alexandra Headland,
                  Minyama, Parrearra, Bokarina, Wurtulla
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Canal estates:</strong> Kawana Waters, Birtinya, Bokarina, Wurtulla,
                  Currimundi
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Northern Sunshine Coast:</strong> Coolum Beach, Marcus Beach, Peregian
                  Springs, Noosa Springs, Doonan, Tinbeerwah
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Southern and inland:</strong> Caloundra, Landsborough, Beerwah,
                  Glenview, Forest Glen, Sippy Downs, Little Mountain
                </p>
              </>
            ),
          },
        ]}
        faqs={[
          {
            question: ALFRED_CLAIM_QUESTION,
            answer:
              ALFRED_CLAIM_ANSWER,
          },
          {
            question: 'Is canal estate flooding covered by home insurance?',
            answer:
              'Cover depends on your policy. Flood, storm and storm surge can be treated separately, so check your product disclosure statement or ask your insurer how it treats rising canal water.',
          },
          {
            question: 'What is Category 3 contamination and why does it matter for Sunshine Coast flood damage?',
            answer:
              'IICRC S500:2025 classifies floodwater that has mixed with sewage overflow, overland stormwater, or other contaminated sources as Category 3 — the highest contamination category. Category 3 flood restoration requires full PPE for all workers, structural opening of affected cavities, antimicrobial treatment of all wet materials, and rigorous air quality testing before reinstatement. Standard water damage contractors are not equipped for Category 3 work — our network uses IICRC-certified restorers specifically trained for contaminated flood scenarios.',
          },
          {
            question: 'How much does flood damage restoration cost on the Sunshine Coast?',
            answer:
              'Flood damage restoration on the Sunshine Coast ranges from $5,000–$20,000 for minor ground-floor flooding (carpet removal, structural drying, antimicrobial treatment) to $15,000–$60,000 for Category 2–3 inundation of a full ground floor requiring wall cavity opening and full reinstatement. Properties with multi-trade recovery scopes — structural, electrical, plumbing, flooring, and painting — can reach $40,000–$150,000 or more. Our platform requires a $2,750 initial commitment ($550 platform fee plus $2,200 contractor credit) to begin emergency make-safe and drying.',
          },
        ]}
        relatedGuides={[
          {
            title: 'Water Damage Sunshine Coast',
            href: '/water-damage-restoration-sunshine-coast',
            description: 'Water damage restoration across the Sunshine Coast for internal leaks and plumbing failures.',
          },
          {
            title: 'Storm Water Damage Sunshine Coast',
            href: '/storm-water-damage-restoration-sunshine-coast',
            description: 'Storm and cyclone wind damage restoration across the Sunshine Coast and Noosa Shire.',
          },
          {
            title: 'Mould Remediation Sunshine Coast',
            href: '/mould-remediation-sunshine-coast',
            description: 'Professional mould remediation for Sunshine Coast properties after flood inundation.',
          },
          {
            title: 'Flood Damage Brisbane',
            href: '/flood-damage-restoration-brisbane',
            description: 'Flood damage restoration across Greater Brisbane.',
          },
        ]}
        cta={{ text: 'Get Emergency Help Now', href: '/claim' }}
      />
    </>
  );
}
