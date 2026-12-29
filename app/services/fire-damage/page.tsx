import { Metadata } from 'next';
import Script from 'next/script';
import Link from 'next/link';
import { Flame } from 'lucide-react';
import { AgContentPageTemplate } from '@/components/antigravity';
import { getRelatedPages } from '@/lib/internal-links';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';
import ServiceChildLinks from '@/components/seo/ServiceChildLinks';

const QFD_AFTER_FIRE = 'https://fire.qld.gov.au/safety-education/recovery/after-a-fire';
const IICRC_S700 = 'https://iicrc.org/s700/';

// Rendered on the page and used for the FAQ schema, so the two cannot differ.
const faqs = [
  {
    question: 'What should I do first after a fire in my home?',
    answer:
      'Stay out until the fire officer in charge says you can go in. Do not reconnect power, gas or water until a licensed tradesperson has checked them. Photograph the damage, list what was affected, tell your insurer, and do not throw anything away before you have spoken to them.',
  },
  {
    question: 'Can smoke damage be completely removed?',
    answer:
      'It depends on what burned, how far the smoke travelled and what it settled on. Hard, sealed surfaces usually clean better than carpet, bedding, insulation and unsealed timber, which may need to be replaced. Your contractor can tell you which items are worth cleaning after an inspection.',
  },
  {
    question: 'How is smoke odour removed after a fire?',
    answer:
      'The source comes first: burnt debris and residue are removed and surfaces are cleaned. Remaining odour may then be treated with methods such as air filtration, thermal fogging or hydroxyl generators, or by sealing affected surfaces. Treating the smell without removing the residue rarely lasts.',
  },
  {
    question: 'Is soot dangerous to health?',
    answer:
      'Soot is made of very fine particles that can irritate the eyes, nose, throat and lungs, and what else it contains depends on what burned. Avoid disturbing it, keep children and pets away, and speak to your doctor about any health concern.',
  },
  {
    question: 'How long does fire damage restoration take?',
    answer:
      'Cleaning one smoke-affected room is a much shorter job than replacing walls, wiring and floors. The size of the fire, water from firefighting, asbestos, drying, approvals and materials all affect the timeline. Ask your contractor for dates in the written scope of works.',
  },
  {
    question: 'Does insurance cover fire and smoke damage?',
    answer:
      'Cover depends on your policy, so check it with your insurer. Your IICRC-certified contractor bills you directly.',
  },
  {
    question: 'Who does the restoration work?',
    answer:
      'Disaster Recovery connects you with an independent IICRC-certified contractor in its national network. The contractor inspects the damage, quotes the work, carries it out and bills you directly.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Fire Damage Restoration',
  description:
    'Fire and smoke damage restoration by independent IICRC-certified contractors: make-safe, soot and smoke residue removal, odour treatment, contents cleaning and repairs.',
  provider: { '@type': 'Organization', '@id': 'https://disasterrecovery.com.au/#organization' },
  areaServed: { '@type': 'Country', name: 'Australia' },
  serviceType: 'Fire Damage Restoration',
  availableChannel: {
    '@type': 'ServiceChannel',
    serviceUrl: 'https://disasterrecovery.com.au/claim',
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://disasterrecovery.com.au' },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Services',
      item: 'https://disasterrecovery.com.au/services',
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'Fire Damage Restoration',
      item: 'https://disasterrecovery.com.au/services/fire-damage',
    },
  ],
};

const cityPages = [
  { label: 'Adelaide', href: '/fire-damage-restoration-adelaide' },
  { label: 'Brisbane', href: '/fire-damage-restoration-brisbane' },
  { label: 'Cairns', href: '/fire-damage-restoration-cairns' },
  { label: 'Canberra', href: '/fire-damage-restoration-canberra' },
  { label: 'Darwin', href: '/fire-damage-restoration-darwin' },
  { label: 'Geelong', href: '/fire-damage-restoration-geelong' },
  { label: 'Gold Coast', href: '/fire-damage-restoration-gold-coast' },
  { label: 'Hobart', href: '/fire-damage-restoration-hobart' },
  { label: 'Innisfail', href: '/fire-damage-restoration-innisfail' },
  { label: 'Mackay', href: '/fire-damage-restoration-mackay' },
  { label: 'Melbourne', href: '/fire-damage-restoration-melbourne' },
  { label: 'Newcastle', href: '/fire-damage-restoration-newcastle' },
  { label: 'Perth', href: '/fire-damage-restoration-perth' },
  { label: 'Rockhampton', href: '/fire-damage-restoration-rockhampton' },
  { label: 'Sunshine Coast', href: '/fire-damage-restoration-sunshine-coast' },
  { label: 'Sydney', href: '/fire-damage-restoration-sydney' },
  { label: 'Townsville', href: '/fire-damage-restoration-townsville' },
  { label: 'Wollongong', href: '/fire-damage-restoration-wollongong' },
];

export const metadata: Metadata = {
  title: 'Fire Damage Restoration Australia',
  description:
    'Fire damage restoration in Australia: what to do first, how soot and smoke odour are removed, what affects cost, and how to reach an IICRC-certified contractor.',
  openGraph: {
    title: 'Fire Damage Restoration Australia',
    description:
      'What to do first after a fire, how soot and smoke odour are removed, what affects cost, and how to reach an IICRC-certified contractor.',
    images: [
      {
        url: '/images/optimised/damage/3D image of a house fire.png',
        width: 1200,
        height: 630,
        alt: 'Illustration of a house fire',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fire Damage Restoration Australia',
    description:
      'What to do first after a fire, how soot and smoke odour are removed, and how to reach an IICRC-certified contractor.',
    images: ['/images/optimised/damage/3D image of a house fire.png'],
  },
  alternates: {
    canonical: '/services/fire-damage',
  },
  other: {
    'geo.region': 'AU',
    'geo.placename': 'Australia',
    'geo.position': '-25.2744;133.7751',
    ICBM: '-25.2744, 133.7751',
  },
};

export default function FireDamagePage() {
  return (
    <>
      {/* All schema data below is trusted static content */}
      <Script
        id="fire-damage-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Script
        id="fire-damage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <Script
        id="fire-damage-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <AgContentPageTemplate
        hero={{
          gradient: 'linear-gradient(135deg, #7F1D1D 0%, #DC2626 100%)',
          heroImage: '/images/generated/disaster-recovery/hero-fire-damage.webp',
          icon: <Flame className="h-12 w-12" />,
          title: 'Fire Damage Restoration',
          subtitle:
            'Lodge a claim online and an IICRC-certified contractor makes the property safe, removes soot and smoke residue, and quotes the repairs.',
        }}
        cta={{ text: 'Get Emergency Help', href: '/claim' }}
        ctaImage="/images/generated/disaster-recovery/cta-fire-damage.webp"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Fire Damage Restoration' },
        ]}
        sections={[
          {
            heading: 'What to do first after a fire',
            body: (
              <>
                <ol className="list-decimal">
                  <li>
                    <strong>Wait for the all-clear.</strong> Check with the fire officer in charge
                    before you go in. Hidden material can reignite, and ceilings, floors and stairs
                    can fail without warning.
                  </li>
                  <li>
                    <strong>Leave the utilities off.</strong> Have a licensed tradesperson check the
                    wiring, gas and appliances before anything is reconnected.
                  </li>
                  <li>
                    <strong>Treat older materials as asbestos.</strong> If the building dates from
                    before 1990, do not disturb burnt sheeting, eaves or roofing.
                  </li>
                  <li>
                    <strong>Record the damage.</strong> Photograph every room, list what was
                    affected, and keep damaged items until you have spoken to your insurer.
                  </li>
                  <li>
                    <strong>Leave the soot alone.</strong> Rubbing can push it further into paint,
                    fabric and carpet.
                  </li>
                </ol>
                <p>
                  Source for the re-entry, utilities and record-keeping steps:{' '}
                  <a href={QFD_AFTER_FIRE} target="_blank" rel="noopener noreferrer">
                    Queensland Fire Department, After a fire
                  </a>
                  .
                </p>
              </>
            ),
          },
          {
            heading: 'How fire damage restoration works',
            background: 'light',
            body: (
              <>
                <ol className="list-decimal">
                  <li>
                    <strong>Make-safe.</strong> Openings are boarded, damaged roofing is covered and
                    unsafe areas are closed off.
                  </li>
                  <li>
                    <strong>Assessment and work plan.</strong> The contractor maps where heat, smoke
                    and firefighting water went, including roof spaces, wall cavities and ducts.
                  </li>
                  <li>
                    <strong>Water removal and drying.</strong> Water used to fight the fire is
                    extracted and wet materials are dried or removed.
                  </li>
                  <li>
                    <strong>Contents.</strong> Items are sorted into those worth cleaning and those
                    to replace, listed, and moved out if the rooms need work.
                  </li>
                  <li>
                    <strong>Soot and residue removal.</strong> Loose soot is vacuumed with
                    HEPA-filtered equipment, then surfaces are dry or wet cleaned to suit the
                    residue.
                  </li>
                  <li>
                    <strong>Odour treatment.</strong> This follows cleaning, once the source of the
                    smell is gone.
                  </li>
                  <li>
                    <strong>Repairs.</strong> Wiring, plasterboard, floors, joinery and paint are
                    repaired or replaced under a separate quote.
                  </li>
                </ol>
                <p>
                  The reference for the assessment, cleaning and odour stages is the{' '}
                  <a href={IICRC_S700} target="_blank" rel="noopener noreferrer">
                    ANSI/IICRC S700 Standard for Professional Fire and Smoke Damage Restoration
                  </a>
                  , first published in 2025. It does not set out how to rebuild. Our{' '}
                  <Link href="/guides/fire-smoke/iicrc-s700-fire-smoke-restoration-standard">
                    plain-English S700 guide
                  </Link>{' '}
                  explains what it means for a homeowner.
                </p>
              </>
            ),
          },
          {
            heading: 'Types of smoke residue',
            body: (
              <>
                <p>
                  Different fires leave different residue, and the wrong cleaning method can set a
                  stain. Ask your contractor to test a small area first.
                </p>
                <ul className="list-disc">
                  <li>
                    <strong>Dry smoke</strong> comes from fast, hot fires. It is powdery and is
                    usually vacuumed and dry-sponged before any liquid is used.
                  </li>
                  <li>
                    <strong>Wet smoke</strong> comes from slow, smouldering fires and plastics. It
                    is sticky, smears easily and has a strong smell.
                  </li>
                  <li>
                    <strong>Protein residue</strong> comes from burnt food. It can be almost
                    invisible, but it discolours paint and smells strongly.
                  </li>
                </ul>
                <p>
                  See the{' '}
                  <Link href="/guides/fire-damage/smoke-damage-cleaning-guide">
                    smoke damage cleaning guide
                  </Link>{' '}
                  for how each one is handled.
                </p>
              </>
            ),
          },
          {
            heading: 'What fire damage restoration costs',
            background: 'light',
            body: (
              <>
                <p>
                  The main cost drivers are how many rooms the smoke reached, whether the structure
                  or wiring was damaged, how much firefighting water was used, and whether asbestos
                  is present. The{' '}
                  <Link href="/guides/cost-guides/how-much-fire-damage-restoration-cost">
                    fire damage restoration cost guide
                  </Link>{' '}
                  breaks these down.
                </p>
                <p>{CALLOUT_FEE_EXPLAINER}</p>
              </>
            ),
          },
          {
            heading: 'Help for your type of fire damage',
            body: <ServiceChildLinks category="fire-damage" />,
          },
          {
            heading: 'Fire damage restoration by city',
            background: 'light',
            body: (
              <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-3">
                {cityPages.map((city) => (
                  <li key={city.href}>
                    <Link href={city.href}>Fire damage restoration {city.label}</Link>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            heading: 'Fire damage questions',
            body: (
              <>
                {faqs.map((faq) => (
                  <div key={faq.question}>
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </>
            ),
          },
        ]}
        relatedPages={getRelatedPages('fire-damage')}
      />
    </>
  );
}
