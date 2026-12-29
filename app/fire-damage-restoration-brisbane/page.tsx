import { Metadata } from 'next';
import Script from 'next/script';
import { Flame } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';
import { NAP } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Fire Damage Restoration Brisbane',
  description:
    'Fire damage restoration in Brisbane: what to do first, smoke and soot removal, asbestos in older homes, costs, and how to reach an IICRC-certified contractor.',
  keywords:
    'fire damage restoration brisbane, fire damage brisbane, smoke damage brisbane, soot removal brisbane, fire restoration brisbane, house fire brisbane',
  openGraph: {
    title: 'Fire Damage Restoration Brisbane',
    description:
      'What to do first after a Brisbane house fire, how smoke and soot are removed, and how to reach an IICRC-certified contractor.',
    images: [
      {
        url: `${NAP.url}/api/og?title=${encodeURIComponent('Fire Damage Restoration')}&city=${encodeURIComponent('Brisbane')}&service=fire-damage-restoration`,
        width: 1200,
        height: 630,
      },
    ],
    type: 'website',
  },
  alternates: {
    canonical: `${NAP.url}/fire-damage-restoration-brisbane`,
  },
};

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${NAP.url}/fire-damage-restoration-brisbane/#localbusiness`,
  name: `${NAP.name} Brisbane`,
  url: `${NAP.url}/fire-damage-restoration-brisbane`,
  description:
    'Fire damage restoration in Brisbane through a network of independent IICRC-certified contractors: smoke damage, soot removal, contents cleaning and structural repairs.',
  image: NAP.ogImage,
  areaServed: {
    '@type': 'City',
    name: 'Brisbane',
    containedInPlace: { '@type': 'State', name: 'Queensland' },
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Brisbane',
    addressRegion: 'QLD',
    addressCountry: 'AU',
  },
  parentOrganization: { '@id': `${NAP.url}/#organization` },
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Fire Damage Restoration Brisbane',
  provider: { '@type': 'Organization', name: NAP.name, '@id': `${NAP.url}/#organization` },
  areaServed: { '@type': 'City', name: 'Brisbane' },
  serviceType: 'Fire Damage Restoration',
  description:
    'Professional fire and smoke damage restoration in Brisbane including emergency board-up, soot removal, odour elimination, contents restoration, and structural rebuild.',
};

// The page template renders these and builds the FAQ schema from them.
const faqs = [
  {
    question: 'How much does fire damage restoration cost in Brisbane?',
    answer:
      'It depends on how many rooms the smoke reached, whether the structure or wiring was damaged, how much water was used to fight the fire, and whether asbestos is present. Your contractor inspects the damage and quotes the work before it starts.',
  },
  {
    question: 'Who do I pay?',
    answer: CALLOUT_FEE_EXPLAINER,
  },
  {
    question: 'How long does fire damage restoration take in Brisbane?',
    answer:
      'Cleaning one smoke-affected room is a much shorter job than replacing walls, wiring and floors. Firefighting water dries more slowly in humid summer weather, and asbestos removal or building approval adds time. Ask your contractor for dates in the written scope of works.',
  },
  {
    question: 'Can smoke damage be fully removed from a Brisbane home?',
    answer:
      'It depends on what burned and what the smoke settled on. Hard, sealed surfaces usually clean well. Carpet, bedding, insulation and unsealed timber, including the raw boards found under and inside many Queenslanders, may need sealing or replacement.',
  },
  {
    question: 'Does insurance cover fire damage restoration in Brisbane?',
    answer:
      'Cover depends on your policy, so check it with your insurer. Your IICRC-certified contractor bills you directly.',
  },
  {
    question: 'What about asbestos after a fire in a Brisbane home?',
    answer:
      'Queensland Health advises that it is reasonable to assume building materials from before 1990 contain asbestos. Do not disturb burnt sheeting, eaves, roofing or ash. If asbestos materials were burnt, or you are not sure, a licensed asbestos removalist should do the clean-up before restoration starts.',
  },
  {
    question: 'How quickly can a contractor attend a house fire in Brisbane?',
    answer:
      'Lodge your claim online and the contractor confirms timing for your area. Work can start only after the fire officer in charge gives the all-clear.',
  },
];

export default function FireDamageRestorationBrisbanePage() {
  return (
    <>
      {/* All schema data below is trusted static content — safe to inject */}
      <Script
        id="fdrb-localbusiness"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <Script
        id="fdrb-service"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <AgGuidePageTemplate
        category="Fire Damage"
        title="Fire Damage Restoration Brisbane"
        subtitle="Fire and smoke damage restoration across Greater Brisbane. Lodge a claim online and an IICRC-certified contractor confirms timing for your area."
        gradient="linear-gradient(135deg, #7F1D1D 0%, #DC2626 100%)"
        icon={<Flame className="h-10 w-10" />}
        lastReviewed="2026-12-29"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Fire Damage', href: '/services/fire-damage' },
          { label: 'Brisbane' },
        ]}
        sections={[
          {
            heading: 'What to do first after a fire in Brisbane',
            body: (
              <>
                <ol className="list-decimal" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Wait for the all-clear.</strong> Check with the fire officer in charge
                    before you go in. Hidden material can reignite, and ceilings, floors and stairs
                    can fail without warning.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Leave power, gas and water off</strong> until a licensed tradesperson
                    has checked them.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Do not disturb burnt sheeting, eaves or ash</strong> in a home from
                    before 1990. It is reasonable to assume it contains asbestos.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Photograph and list the damage</strong>, and keep damaged items until
                    you have spoken to your insurer.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>If you rent</strong>, tell your agent or landlord. They are responsible
                    for securing the property.
                  </li>
                </ol>
                <p style={{ marginTop: '1rem' }}>
                  Sources:{' '}
                  <a
                    href="https://fire.qld.gov.au/safety-education/recovery/after-a-fire"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Queensland Fire Department, After a fire
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://www.qld.gov.au/health/staying-healthy/environmental/after-a-disaster/bushfires/asbestos-hazards"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Queensland Government, Asbestos hazards after a fire
                  </a>
                  .
                </p>
              </>
            ),
          },
          {
            heading: 'What makes Brisbane homes different after a fire',
            body: (
              <>
                <p>
                  <strong>Queenslanders and other timber homes.</strong> Raised floors, open
                  subfloors, tongue-and-groove walls and high ceilings give smoke many paths. Soot
                  can settle under the house, behind wall boards and in the roof space, so the
                  inspection should cover those areas as well as the burnt room.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Post-war fibro homes.</strong> Wall sheeting, eaves and wet-area linings
                  from before 1990 may contain asbestos. That work belongs to a licensed removalist
                  and comes before cleaning.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Units and townhouses.</strong> Smoke can travel through shared roof
                  spaces, risers and ducts. Tell the body corporate early, because common property
                  may need its own inspection.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Humidity.</strong> Firefighting water left in walls and floors can lead to
                  mould, so drying runs alongside the smoke clean-up.
                </p>
              </>
            ),
          },
          {
            heading: 'What affects the cost in Brisbane',
            body: (
              <>
                <ul className="list-disc" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    How many rooms the smoke reached, not only the room that burned.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Whether framing, roofing or wiring was damaged by heat.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    How much water was used, and how far it soaked in.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Whether asbestos has to be removed first.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    How many contents are cleaned, stored or replaced.
                  </li>
                </ul>
                <p style={{ marginTop: '1rem' }}>
                  The{' '}
                  <a href="/guides/cost-guides/how-much-fire-damage-restoration-cost">
                    fire damage restoration cost guide
                  </a>{' '}
                  explains each of these.
                </p>
                <p style={{ marginTop: '1rem' }}>{CALLOUT_FEE_EXPLAINER}</p>
              </>
            ),
          },
          {
            heading: 'The Fire Restoration Process',
            body: (
              <>
                <p>
                  The reference for assessing and cleaning fire and smoke damage is the ANSI/IICRC
                  S700 standard, first published in 2025. A typical job moves through these stages:
                </p>
                <ol className="list-decimal" style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Emergency board-up and make-safe:</strong> Securing the property against
                    weather, trespassers, and further damage. Tarping damaged roofing, boarding
                    broken windows, and isolating electrical and gas services.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Structural assessment:</strong> Where heat reached the frame or roof, an
                    engineer or builder checks what can stay and what has to be replaced.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Contents pack-out:</strong> Salvageable contents are catalogued, packed,
                    and transported to a specialist cleaning facility. Non-salvageable items are
                    documented for insurance purposes.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Soot and smoke removal:</strong> HEPA vacuuming of all surfaces,
                    chemical sponge cleaning, wet cleaning, and specialist treatment for different
                    soot types (wet vs dry soot).
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Odour elimination:</strong> Once the residue is gone, remaining smells
                    may be treated with air filtration, thermal fogging or hydroxyl generators, or
                    by sealing surfaces.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Rebuild and restoration:</strong> Damaged framing, plasterboard, wiring
                    and finishes are repaired or replaced under a separate quote.
                  </li>
                </ol>
              </>
            ),
          },
          {
            heading: 'Lodging a claim from any Brisbane suburb',
            body: (
              <>
                <p>
                  The online claim form accepts property addresses from every Brisbane suburb and
                  the surrounding areas, including:
                </p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Inner Brisbane:</strong> Brisbane CBD, Fortitude Valley, South Brisbane,
                  West End, Paddington, Red Hill, New Farm, Kangaroo Point, Spring Hill
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Northern Suburbs:</strong> Chermside, Nundah, Aspley, Albany Creek,
                  Strathpine, Brendale, Kallangur, North Lakes, Caboolture
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Southern Suburbs:</strong> Mount Gravatt, Sunnybank, Eight Mile Plains,
                  Springwood, Logan, Browns Plains, Beenleigh
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Western Suburbs:</strong> Toowong, Indooroopilly, Kenmore, Chapel Hill,
                  The Gap, Ipswich, Springfield, Forest Lake
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Eastern Suburbs:</strong> Wynnum, Manly, Carindale, Coorparoo,
                  Morningside, Bulimba, Hawthorne, Cannon Hill
                </p>
                <p style={{ marginTop: '1rem' }}>
                  View suburb-specific pages:{' '}
                  <a href="/locations/brisbane/fire-damage-restoration">Brisbane city-wide</a>,{' '}
                  <a href="/locations/brisbane/paddington/fire-damage-restoration">Paddington</a>,{' '}
                  <a href="/locations/brisbane/west-end/fire-damage-restoration">West End</a>.
                </p>
              </>
            ),
          },
          {
            heading: 'Common causes of fire damage in Brisbane homes',
            body: (
              <>
                <ul className="list-disc" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.75rem' }}>
                    <strong>Kitchen fires.</strong> The{' '}
                    <a
                      href="https://www.fire.qld.gov.au/safety-education/using-fire-indoors/appliance"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Queensland Fire Department
                    </a>{' '}
                    says almost half of all fires start in the kitchen. The burnt area may be small
                    while greasy residue spreads through the rest of the home. See{' '}
                    <a href="/services/fire-damage/kitchen-fire-damage">kitchen fire damage</a>.
                  </li>
                  <li style={{ marginBottom: '0.75rem' }}>
                    <strong>Electrical fires.</strong> These can start inside a wall or ceiling, so
                    damage may extend past what you can see. See{' '}
                    <a href="/services/fire-damage/electrical-fire-damage">
                      electrical fire damage
                    </a>
                    .
                  </li>
                  <li style={{ marginBottom: '0.75rem' }}>
                    <strong>Bushfire smoke and embers.</strong> Homes near bushland can have ash and
                    smoke inside without being burnt. See{' '}
                    <a href="/services/fire-damage/bushfire-smoke-damage">bushfire smoke damage</a>.
                  </li>
                </ul>
              </>
            ),
          },
        ]}
        faqs={faqs}
        relatedGuides={[
          {
            title: 'Fire Damage Restoration in Australia',
            href: '/services/fire-damage',
            description:
              'The national overview: smoke residue types, process, costs and other cities.',
          },
          {
            title: 'Smoke Damage Cleaning Guide',
            href: '/guides/fire-damage/smoke-damage-cleaning-guide',
            description: 'Detailed guide to professional smoke and soot removal techniques.',
          },
          {
            title: 'Water Damage Restoration Brisbane',
            href: '/water-damage-restoration-brisbane',
            description: 'Help with the water left behind by firefighting, leaks and storms.',
          },
        ]}
        cta={{ text: 'Get Emergency Help Now', href: '/claim' }}
      />
    </>
  );
}
