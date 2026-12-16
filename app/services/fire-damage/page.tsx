import { Metadata } from 'next';
import Script from 'next/script';
import { Flame } from 'lucide-react';
import { AgContentPageTemplate } from '@/components/antigravity';
import { getRelatedPages } from '@/lib/internal-links';
import ServiceChildLinks from '@/components/seo/ServiceChildLinks';

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What should I do immediately after a fire in my home?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Do not re-enter until emergency services confirm the structure is safe. Contact your insurer to lodge your claim. Photograph all visible damage before any cleanup begins. Do not attempt to clean soot yourself — disturbing soot residue can embed it further and complicate the restoration scope.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does home insurance cover fire and smoke damage in Australia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes — fire and smoke damage is one of the most commonly covered perils under Australian home insurance policies. This typically includes structural fire damage, smoke odour treatment, soot removal, and contents replacement. Lodge your claim promptly and request an IICRC-certified assessor.',
      },
    },
    {
      '@type': 'Question',
      name: 'How is smoke odour removed after a fire?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Professional smoke odour remediation uses a combination of thermal fogging, ozone treatment, hydroxyl generation, and HEPA filtration. IICRC-certified technicians assess which method is appropriate based on the fire type, building materials, and affected surfaces. Surface cleaning alone is insufficient for embedded smoke particles.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is soot dangerous to health?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Soot contains fine particulate matter, volatile organic compounds (VOCs), and potentially carcinogenic residues depending on what burned. Exposure causes respiratory irritation and long-term health risks. IICRC-certified contractors use PPE and HEPA-filtered equipment for safe removal.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long does fire damage restoration take?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'For moderate fire damage, content cleaning and smoke odour treatment typically takes 1–2 weeks. Structural repairs including wall replacement, flooring, and painting take 4–12 weeks. Extensive losses requiring structural rebuilding may take 3–6 months, subject to insurer approval timelines.',
      },
    },
  ],
}

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Fire & Smoke Damage Restoration',
  description: 'Expert fire and smoke damage restoration services following IICRC S700:2025 standards. Soot removal, smoke odour elimination, structural fire damage repair. 24/7 emergency response.',
  provider: { '@type': 'Organization', '@id': 'https://disasterrecovery.com.au/#organization' },
  areaServed: { '@type': 'Country', name: 'Australia' },
  serviceType: 'Fire Damage Restoration',
  availableChannel: { '@type': 'ServiceChannel', serviceUrl: 'https://disasterrecovery.com.au/claim' },
  hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], opens: '00:00', closes: '23:59' },
};

export const metadata: Metadata = {
  title: 'Fire & Smoke Damage Restoration | IICRC Certified',
  description: 'Expert fire and smoke damage restoration services following IICRC S700:2025 standards. Soot removal, smoke odour elimination, structural fire damage repair. Request help online 24/7 via the national contractor network (metro-prioritised; regional times vary).',
  keywords: [
    'fire damage restoration',
    'smoke damage cleanup',
    'soot removal',
    'fire damage repair',
    'smoke odour removal',
    'IICRC S700:2025 certified',
    'structural fire damage',
    'fire restoration company',
    'smoke damage restoration',
    'fire cleanup services',
    'thermal fogging',
    'ozone treatment',
    'fire damage assessment',
    'smoke residue removal',
    'fire damage specialists'
  ],
  openGraph: {
    title: 'Fire & Smoke Damage Restoration | IICRC Certified Specialists',
    description: 'Professional fire and smoke damage restoration following IICRC S700:2025 standards. Request help online 24/7 for complete fire damage recovery.',
    images: [
      {
        url: '/images/optimised/damage/3D image of a house fire.png',
        width: 1200,
        height: 630,
        alt: 'Professional fire damage restoration service' },
    ] },
  twitter: {
    card: 'summary_large_image',
    title: 'Fire & Smoke Damage Restoration | IICRC Certified',
    description: 'Expert fire damage restoration services. IICRC S700:2025 certified technicians. Request help online 24/7 via the national contractor network (metro-prioritised; regional times vary).',
    images: ['/images/optimised/damage/3D image of a house fire.png'] },
  alternates: {
    canonical: '/services/fire-damage' },
  other: {
    'geo.region': 'AU',
    'geo.placename': 'Australia',
    'geo.position': '-25.2744;133.7751',
    'ICBM': '-25.2744, 133.7751' }
};

export default function FireDamagePage() {
  return (
    <>
    <Script id="fire-damage-faq-schema" type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
    />
    <Script id="fire-damage-schema" type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
    />
    <AgContentPageTemplate
      hero={{
        gradient: 'linear-gradient(135deg, #7F1D1D 0%, #DC2626 100%)',
        heroImage: '/images/generated/disaster-recovery/hero-fire-damage.webp',
        icon: <Flame className="h-12 w-12" />,
        title: 'Fire & Smoke Damage Restoration',
        subtitle: 'Expert fire and smoke damage restoration services following IICRC S700:2025 standards. Soot removal, smoke odour elimination, structural fire damage repair. 24/7 emergency response via the national contractor network (metro-prioritised; regional times vary).',
      }}
      cta={{ text: 'Get Emergency Help', href: '/claim' }}
      ctaImage="/images/generated/disaster-recovery/cta-fire-damage.webp"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Services', href: '/services' },
        { label: 'Fire & Smoke Damage Restoration' },
      ]}
      sections={[
        {
          heading: 'Fire Damage Restoration Services',
          body: <ServiceChildLinks category="fire-damage" />,
        },
      ]}
      relatedPages={getRelatedPages('fire-damage')}
    />
    </>
  );
}
