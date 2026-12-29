import { Metadata } from 'next';
import Script from 'next/script';
import { Droplets } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { NAP } from '@/lib/constants';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';

/**
 * DR-475: Water Damage Restoration Brisbane
 *
 * Created: 9 April 2026
 * 29 December 2026: first steps, drying process, water categories and cost
 * drivers added, each general or cited to its source.
 * DR-1028 (14 December 2026): unsupported claims removed (client fee, price
 * ranges, standards wording, insurance advice, Alfred date and figures,
 * 24/7 response, risk-profile and moisture copy, provider schema). What happens after a claim is lodged now quotes the
 * founder-approved call-out fee notice instead of restating it.
 * ACL s18 compliant.
 */

export const metadata: Metadata = {
  title: 'Water Damage Restoration Brisbane',
  description:
    'Water damage in Brisbane: what to do first, how drying works, what affects cost, and how to reach an IICRC-certified contractor for leaks, storms and floods.',
  keywords:
    'water damage restoration brisbane, water damage brisbane, flood damage brisbane, burst pipe brisbane, water damage repair brisbane, structural drying brisbane',
  openGraph: {
    title: 'Water Damage Restoration Brisbane | IICRC-Certified Contractors',
    description:
      'Lodge a claim online and a qualified local IICRC-certified contractor will contact you about water damage to your Brisbane property.',
    images: [
      {
        url: `${NAP.url}/api/og?title=${encodeURIComponent('Water Damage Restoration')}&city=${encodeURIComponent('Brisbane')}&service=water-damage-restoration`,
        width: 1200,
        height: 630,
      },
    ],
    type: 'website',
  },
  alternates: {
    canonical: `${NAP.url}/water-damage-restoration-brisbane`,
  },
};

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${NAP.url}/water-damage-restoration-brisbane/#localbusiness`,
  name: `${NAP.name} Brisbane`,
  url: `${NAP.url}/water-damage-restoration-brisbane`,
  description:
    'Connects Brisbane property owners with qualified local IICRC-certified contractors for water damage restoration.',
  image: NAP.ogImage,
  areaServed: {
    '@type': 'City',
    name: 'Brisbane',
    containedInPlace: { '@type': 'State', name: 'Queensland' },
  },
  parentOrganization: { '@id': `${NAP.url}/#organization` },
};

// The page template renders these and builds the FAQ schema from them.
const faqs = [
  {
    question: 'Who can dry out my flooded or water-damaged home in Brisbane?',
    answer:
      'Lodge a claim at disasterrecovery.com.au/claim. A qualified local IICRC-certified contractor from the NRPG network will contact you to make the property safe and inspect the damage.',
  },
  {
    question: 'What happens on the first visit?',
    answer: CALLOUT_FEE_EXPLAINER,
  },
  {
    question: 'How long does it take to dry out a house in Brisbane?',
    answer:
      'It depends on how far the water spread, how long it sat, and what got wet. Timber floors, plasterboard and concrete dry at different rates, and humid weather slows drying when a house is simply left open. The contractor should measure moisture during the job and show you the readings before drying equipment is removed.',
  },
  {
    question: 'Do wet carpet and plasterboard have to be replaced?',
    answer:
      'Not always. Clean water that is dealt with early may leave materials that can be dried. Material soaked by sewage or grossly contaminated floodwater usually has to be removed. The contractor decides after checking the water source and how far the moisture went.',
  },
  {
    question: 'Does insurance cover water damage in Brisbane?',
    answer:
      'Cover depends on your policy and on where the water came from, so check it with your insurer. Your IICRC-certified contractor bills you directly.',
  },
];

export default function WaterDamageRestorationBrisbanePage() {
  return (
    <>
      <Script
        id="wdrbne-localbusiness"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <AgGuidePageTemplate
        category="Water Damage"
        title="Water Damage Restoration Brisbane"
        subtitle="Water damage restoration across Brisbane suburbs. Lodge a claim online and a qualified local IICRC-certified contractor will contact you."
        gradient="linear-gradient(135deg, #0F2942 0%, #1565C0 100%)"
        icon={<Droplets className="h-10 w-10" />}
        lastReviewed="2026-12-29"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Water Damage', href: '/services/water-damage' },
          { label: 'Brisbane' },
        ]}
        sections={[
          {
            heading: 'What to do first',
            body: (
              <ol className="list-decimal" style={{ paddingLeft: '1.5rem' }}>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Keep away from electrical danger.</strong> Do not walk into water near
                  power points, appliances or the switchboard. If you cannot reach the switchboard
                  safely, call an electrician.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Stop the water.</strong> For a burst pipe or appliance leak, turn off the
                  tap at the appliance or at the water meter.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Stay out from under a sagging ceiling.</strong> It may be holding water
                  and can fall.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Take photos</strong> of the source, the rooms and the damaged items before
                  you move them, then tell your insurer.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Lift what is still dry.</strong> Move furniture, rugs and electronics off
                  wet floors if it is safe.
                </li>
              </ol>
            ),
          },
          {
            heading: 'What happens after you lodge a claim',
            body: <p>{CALLOUT_FEE_EXPLAINER}</p>,
          },
          {
            heading: 'How water damage restoration works',
            body: (
              <>
                <ol className="list-decimal" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Inspection.</strong> The contractor finds the source and checks how
                    contaminated the water is and how far it travelled, including under floors and
                    behind walls.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Extraction.</strong> Standing water is pumped or vacuumed out.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Removal.</strong> Materials that cannot be cleaned or dried are taken
                    out.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Drying.</strong> Air movers and dehumidifiers work together. The
                    contractor measures moisture and moves equipment as areas dry.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Repairs.</strong> Plasterboard, flooring, cabinets and paint are quoted
                    separately.
                  </li>
                </ol>
                <p style={{ marginTop: '1rem' }}>
                  See the{' '}
                  <a href="/guides/water-damage/iicrc-s500-water-damage-restoration-standard">
                    guide to the IICRC S500 water damage standard
                  </a>{' '}
                  and{' '}
                  <a href="/guides/water-damage/subfloor-drying-moisture-management">
                    how subfloors are dried
                  </a>
                  .
                </p>
              </>
            ),
          },
          {
            heading: 'Common water damage in Brisbane homes',
            body: (
              <ul className="list-disc" style={{ paddingLeft: '1.5rem' }}>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Summer storms.</strong> Wind-driven rain gets in through damaged roofs,
                  windows and blocked gutters. See{' '}
                  <a href="/services/water-damage/roof-leak-damage">roof leak damage</a>.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Burst pipes and hot water systems.</strong> Water can run for hours before
                  anyone notices. See <a href="/services/water-damage/burst-pipes">burst pipes</a>.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Units and townhouses.</strong> Water can travel between floors, so tell
                  the body corporate and the neighbours below.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Queenslanders.</strong> Timber floors and wall boards can hold moisture
                  after the surface feels dry, so ask for readings from underneath as well as above.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>River, creek and overland flooding.</strong> This needs different
                  handling. See{' '}
                  <a href="/flood-damage-restoration-brisbane">flood damage restoration Brisbane</a>
                  .
                </li>
              </ul>
            ),
          },
          {
            heading: 'What affects the cost',
            body: (
              <p>
                The main drivers are the area affected, how contaminated the water is, how long it
                sat, what has to be removed, and how many days the equipment runs. The{' '}
                <a href="/guides/cost-guides/how-much-water-damage-restoration-cost">
                  water damage restoration cost guide
                </a>{' '}
                explains each one.
              </p>
            ),
          },
          {
            heading: 'Lodging a Claim from Any Brisbane Suburb',
            body: (
              <>
                <p>
                  The online claim form accepts property addresses from every Brisbane suburb,
                  including:
                </p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Inner City / South Bank:</strong> Brisbane CBD, South Brisbane, Kangaroo
                  Point, Fortitude Valley, Spring Hill, Newstead, Teneriffe, New Farm
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Inner North:</strong> Newmarket, Kelvin Grove, Herston, Red Hill,
                  Paddington, Ashgrove, The Gap, Keperra, Mitchelton, Everton Park
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Inner South:</strong> West End, Highgate Hill, Greenslopes, Annerley,
                  Yeronga, Moorooka, Rocklea, Salisbury, Coopers Plains
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Eastern Suburbs:</strong> Bulimba, Hawthorne, Balmoral, Morningside,
                  Norman Park, Camp Hill, Coorparoo, Seven Hills
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Western Suburbs:</strong> Toowong, Auchenflower, Milton, Taringa,
                  Indooroopilly, St Lucia, Graceville, Sherwood, Corinda, Oxley
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Northern Growth Corridor:</strong> Chermside, Aspley, Stafford, Kedron,
                  Nundah, Northgate, Virginia, Zillmere, Fitzgibbon, Mango Hill
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Southern Suburbs:</strong> Eight Mile Plains, Runcorn, Sunnybank,
                  Calamvale, Algester, Parkinson, Robertson, Stretton, Drewvale
                </p>
              </>
            ),
          },
        ]}
        faqs={faqs}
        relatedGuides={[
          {
            title: 'Flood Damage Restoration Brisbane',
            href: '/flood-damage-restoration-brisbane',
            description: 'River, creek and overland flooding: safety, clean-up and drying.',
          },
          {
            title: 'Ex-TC Alfred, March 2025',
            href: '/events/cyclone-alfred-queensland-2025',
            description:
              'Dates, recorded damage, closed payments and what to do about damage found later.',
          },
          {
            title: 'Water Damage Restoration Melbourne',
            href: '/water-damage-restoration-melbourne',
            description: 'Lodging a water damage claim in Melbourne.',
          },
          {
            title: 'Water Damage Restoration Sydney',
            href: '/water-damage-restoration-sydney',
            description: 'Lodging a water damage claim in Sydney.',
          },
          {
            title: 'Mould Remediation',
            href: '/services/mould-remediation',
            description: 'Guide to mould after water damage.',
          },
        ]}
        cta={{ text: 'Lodge a Claim', href: '/claim' }}
      />
    </>
  );
}
