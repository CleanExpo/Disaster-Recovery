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
 * DR-1028 (14 December 2026): unsupported claims removed (client fee, price
 * ranges, standards wording, insurance advice, Alfred date and figures,
 * 24/7 response, risk-profile and moisture copy, provider schema). What happens after a claim is lodged now quotes the
 * founder-approved call-out fee notice instead of restating it.
 * ACL s18 compliant.
 */

export const metadata: Metadata = {
  title: 'Water Damage Restoration Brisbane | IICRC-Certified Contractors',
  description: 'Water damage restoration across Brisbane suburbs. Lodge a claim online and a qualified local IICRC-certified contractor will contact you, tell you their call-out fee, make the property safe and inspect the damage.',
  keywords: 'water damage restoration brisbane, water damage brisbane, flood damage brisbane, burst pipe brisbane, water damage repair brisbane, structural drying brisbane',
  openGraph: {
    title: 'Water Damage Restoration Brisbane | IICRC-Certified Contractors',
    description: 'Lodge a claim online and a qualified local IICRC-certified contractor will contact you about water damage to your Brisbane property.',
    images: [{ url: `${NAP.url}/api/og?title=${encodeURIComponent('Water Damage Restoration')}&city=${encodeURIComponent('Brisbane')}&service=water-damage-restoration`, width: 1200, height: 630 }],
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
  description: 'Connects Brisbane property owners with qualified local IICRC-certified contractors for water damage restoration.',
  image: NAP.ogImage,
  areaServed: { '@type': 'City', name: 'Brisbane', containedInPlace: { '@type': 'State', name: 'Queensland' } },
  parentOrganization: { '@id': `${NAP.url}/#organization` },
};

// One list feeds both the visible FAQ and the FAQPage schema, so they cannot drift apart.
const faqs = [
  {
    question: 'Who can dry out my flooded or water-damaged home in Brisbane?',
    answer: 'Lodge a claim at disasterrecovery.com.au/claim. A qualified local IICRC-certified contractor from the NRPG network will contact you to make the property safe and inspect the damage.',
  },
  {
    question: 'What happens on the first visit?',
    answer: CALLOUT_FEE_EXPLAINER,
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
};

export default function WaterDamageRestorationBrisbanePage() {
  return (
    <>
      <Script id="wdrbne-localbusiness" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <Script id="wdrbne-faq" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <AgGuidePageTemplate
        category="Water Damage"
        title="Water Damage Restoration Brisbane"
        subtitle="Water damage restoration across Brisbane suburbs. Lodge a claim online and a qualified local IICRC-certified contractor will contact you."
        gradient="linear-gradient(135deg, #0F2942 0%, #1565C0 100%)"
        icon={<Droplets className="h-10 w-10" />}
        lastReviewed="2026-12-14"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Water Damage', href: '/services/water-damage' },
          { label: 'Brisbane' },
        ]}
        sections={[
          {
            heading: 'What happens after you lodge a claim',
            body: <p>{CALLOUT_FEE_EXPLAINER}</p>,
          },
          {
            heading: 'Lodging a Claim from Any Brisbane Suburb',
            body: (
              <>
                <p>The online claim form accepts property addresses from every Brisbane suburb, including:</p>
                <p style={{ marginTop: '1rem' }}>
                  <strong>Inner City / South Bank:</strong> Brisbane CBD, South Brisbane, Kangaroo Point, Fortitude
                  Valley, Spring Hill, Newstead, Teneriffe, New Farm
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Inner North:</strong> Newmarket, Kelvin Grove, Herston, Red Hill, Paddington, Ashgrove,
                  The Gap, Keperra, Mitchelton, Everton Park
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Inner South:</strong> West End, Highgate Hill, Greenslopes, Annerley, Yeronga, Moorooka,
                  Rocklea, Salisbury, Coopers Plains
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Eastern Suburbs:</strong> Bulimba, Hawthorne, Balmoral, Morningside, Norman Park,
                  Camp Hill, Coorparoo, Seven Hills
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Western Suburbs:</strong> Toowong, Auchenflower, Milton, Taringa, Indooroopilly,
                  St Lucia, Graceville, Sherwood, Corinda, Oxley
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Northern Growth Corridor:</strong> Chermside, Aspley, Stafford, Kedron, Nundah,
                  Northgate, Virginia, Zillmere, Fitzgibbon, Mango Hill
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  <strong>Southern Suburbs:</strong> Eight Mile Plains, Runcorn, Sunnybank, Calamvale, Algester,
                  Parkinson, Robertson, Stretton, Drewvale
                </p>
              </>
            ),
          },
        ]}
        faqs={faqs}
        relatedGuides={[
          { title: 'Ex-TC Alfred Recovery Guide', href: '/events/ex-cyclone-alfred-recovery', description: 'For property owners still dealing with Ex-TC Alfred damage.' },
          { title: 'Water Damage Restoration Melbourne', href: '/water-damage-restoration-melbourne', description: 'Lodging a water damage claim in Melbourne.' },
          { title: 'Water Damage Restoration Sydney', href: '/water-damage-restoration-sydney', description: 'Lodging a water damage claim in Sydney.' },
          { title: 'Mould Remediation Brisbane', href: '/services/mould-remediation', description: 'Guide to mould after water damage.' },
        ]}
        cta={{ text: 'Lodge a Claim', href: '/claim' }}
      />
    </>
  );
}
