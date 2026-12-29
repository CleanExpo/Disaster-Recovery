import { Metadata } from 'next';
import { Siren } from 'lucide-react';
import Script from 'next/script';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';

export const metadata: Metadata = {
  title: 'Emergency Water Damage: Who to Call First',
  description:
    'Expert answers and solutions for "who to call for emergency water damage". IICRC certified professionals nationwide. Request help online 24/7.',
  keywords:
    'who to call for emergency water damage, disaster recovery, restoration services, Australia, IICRC certified',
  alternates: {
    canonical:
      'https://disasterrecovery.com.au/guides/emergency-guides/who-to-call-water-damage-emergency',
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Who should I call first for emergency water damage in Australia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'If there is immediate danger (rising floodwater, structural collapse, gas smell, electrocution risk), call 000 first. For storm and flood assistance that is not life-threatening, call the SES on 132 500. For burst pipes, call a licensed plumber to stop the water source. Then contact a professional restoration company to begin water extraction and drying \u2014 Disaster Recovery connects you with IICRC-certified contractors through our online claim platform.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do I need to wait for my insurer before starting cleanup?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Check your policy or ask your insurer whether you need approval before make-safe work. Lodge your claim with your insurer as soon as practical. Starting extraction and drying sooner can limit the damage. Your IICRC-certified contractor bills you directly, not your insurer. Ask your contractor for a written scope of works and an itemised invoice to send to your insurer.',
      },
    },
    {
      '@type': 'Question',
      name: 'How quickly can a restoration company respond to water damage?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Lodge a claim online at disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor will contact you. The contractor confirms timing for your area. Starting water extraction and drying sooner can help limit the risk of mould growth.',
      },
    },
    {
      '@type': 'Question',
      name: 'What does emergency make-safe include for water damage?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Emergency make-safe can include water extraction using commercial pumps and wet vacuums, deployment of air movers and dehumidifiers for structural drying, moisture mapping to determine the full extent of damage, antimicrobial treatment where required, and photo and written documentation. Your contractor confirms the scope for your property.',
      },
    },
    {
      '@type': 'Question',
      name: 'What information do I need when calling about water damage?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Have the following ready: the water source (burst pipe, appliance, storm, sewage), number of rooms affected and which levels of the building, whether water is still flowing, property type (house, apartment, commercial), access details (address, unit number, parking, who will be on-site), and your insurance policy number if available. This helps your contractor arrive with the right equipment and crew.',
      },
    },
  ],
};

export default function WhoToCallWaterDamageEmergencyPage() {
  return (
    <>
      <Script
        id="whocall-faq"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <AgGuidePageTemplate
        category="Emergency Guides"
        title="Emergency Water Damage: Who to Call First"
        gradient="linear-gradient(135deg, #7F1D1D 0%, #DC2626 100%)"
        icon={<Siren className="h-10 w-10" />}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Guides', href: '/guides' },
          { label: 'Emergency Guides', href: '/guides/emergency' },
          { label: 'Emergency Water Damage: Who to Call First' },
        ]}
        sections={[
          {
            heading: 'Who to Call and in What Order',
            body: (
              <>
                <p>
                  In a water damage emergency, knowing who to call — and in what sequence — can save
                  hours of confusion and prevent secondary damage. Here is the recommended order for
                  Australian property owners.
                </p>
                <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>1. Emergency services (if life-threatening):</strong> Call 000 if there
                    is immediate danger — rising floodwater, structural collapse, gas smell, or risk
                    of electrocution. For storm and flood assistance that is urgent but not
                    life-threatening, call the SES on 132 500.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>2. Plumber (for burst pipes or supply leaks):</strong> If the water
                    source is a burst pipe, leaking hot water system, or plumbing failure, call a
                    licensed plumber to isolate and repair the source. Turn off the mains water at
                    the meter while you wait if you can do so safely.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>3. Restoration company (for extraction and drying):</strong> Once the
                    water source is stopped or the storm has passed, a professional restoration
                    company should begin water extraction and structural drying as soon as possible.
                    Disaster Recovery connects you with IICRC-certified contractors — lodge a claim
                    online at disasterrecovery.com.au/claim and a qualified local IICRC-certified
                    contractor will contact you.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>4. Your insurer (to lodge a claim):</strong> Contact your insurance
                    company to report the damage and obtain a claim reference number. Do not wait
                    for insurer approval before starting emergency make-safe — most policies require
                    you to take reasonable steps to mitigate further damage.
                  </li>
                </ul>
              </>
            ),
          },
          {
            heading: 'What to Tell the Restoration Company',
            body: (
              <>
                <p>
                  When you contact a restoration company or submit a claim through Disaster
                  Recovery, having the following information ready helps your contractor respond
                  faster and arrive with the right equipment.
                </p>
                <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Water source:</strong> Is it a burst pipe, appliance failure, roof leak,
                    storm damage, sewage backup, or floodwater? This determines the water category
                    (1, 2, or 3) and the equipment and PPE the crew needs to bring.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Area affected:</strong> How many rooms? Which levels of the building? Is
                    water still actively flowing or has it stopped? Approximate depth of standing
                    water if present.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Property type:</strong> Residential house, apartment, townhouse,
                    commercial premises, strata building? Multi-storey properties and strata
                    situations may require coordination with body corporate or building management.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Access information:</strong> Street address, unit number, building
                    access codes, parking availability for service vehicles, and who will be on-site
                    to provide access. If the property is tenanted, confirm whether the tenant or
                    landlord is the point of contact.
                  </li>
                </ul>
              </>
            ),
          },
          {
            heading: 'Emergency Make-Safe — What It Includes',
            body: (
              <>
                <p>
                  Emergency make-safe is the first phase of professional water damage restoration.
                  Its purpose is to stop the damage from getting worse, stabilise the property, and
                  protect occupants and contents.
                </p>
                <p style={{ marginTop: '1rem' }}>{CALLOUT_FEE_EXPLAINER}</p>
                <p style={{ marginTop: '1rem' }}>
                  During make-safe, your IICRC-certified contractor can extract standing water,
                  deploy drying equipment (air movers and dehumidifiers), take moisture readings to
                  map the extent of damage and apply antimicrobial treatment where required. Your
                  contractor confirms the scope for your property. Ask your contractor for a written
                  scope of works and an itemised invoice to send to your insurer.
                </p>
              </>
            ),
          },
          {
            heading: 'After the Call — Preparing for Your Contractor',
            body: (
              <>
                <p>
                  While waiting for your restoration contractor to arrive, there are several things
                  you can do to protect your property and support your insurance claim.
                </p>
                <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Document everything:</strong> Photograph and video all affected areas,
                    damaged items, and the water source. Capture wide-angle room shots and close-up
                    detail shots. Include a reference object (like a ruler or coin) for scale where
                    possible. This evidence is critical for your insurance claim.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Save all receipts:</strong> Keep receipts for any emergency purchases
                    (mops, buckets, towels, temporary accommodation, takeaway meals). These may be
                    claimable under your insurance policy depending on your cover.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Move valuables to dry areas:</strong> If safe to do so, move
                    electronics, documents, photographs, and other irreplaceable items out of the
                    affected area. Place aluminium foil or plastic under furniture legs to prevent
                    staining on wet carpet.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Prepare for your insurer:</strong> Gather your policy number, claim
                    reference number (if already lodged), and a list of damaged items with
                    approximate values. Your Disaster Recovery documentation pack will supplement
                    this with professional-grade evidence.
                  </li>
                </ul>
              </>
            ),
          },
        ]}
        faqs={[
          {
            question: 'Who should I call first for emergency water damage in Australia?',
            answer:
              'If there is immediate danger (rising floodwater, structural collapse, gas smell, electrocution risk), call 000 first. For storm and flood assistance that is not life-threatening, call the SES on 132 500. For burst pipes, call a licensed plumber to stop the water source. Then contact a professional restoration company to begin water extraction and drying — Disaster Recovery connects you with IICRC-certified contractors through our online claim platform.',
          },
          {
            question: 'Do I need to wait for my insurer before starting cleanup?',
            answer:
              'Check your policy or ask your insurer whether you need approval before make-safe work. Lodge your claim with your insurer as soon as practical. Starting extraction and drying sooner can limit the damage. Your IICRC-certified contractor bills you directly, not your insurer. Ask your contractor for a written scope of works and an itemised invoice to send to your insurer.',
          },
          {
            question: 'How quickly can a restoration company respond to water damage?',
            answer:
              'Lodge a claim online at disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor will contact you. The contractor confirms timing for your area. Starting water extraction and drying sooner can help limit the risk of mould growth.',
          },
          {
            question: 'What does emergency make-safe include for water damage?',
            answer:
              'Emergency make-safe can include water extraction using commercial pumps and wet vacuums, deployment of air movers and dehumidifiers for structural drying, moisture mapping to determine the full extent of damage, antimicrobial treatment where required, and photo and written documentation. Your contractor confirms the scope for your property.',
          },
          {
            question: 'What information do I need when calling about water damage?',
            answer:
              'Have the following ready: the water source (burst pipe, appliance, storm, sewage), number of rooms affected and which levels of the building, whether water is still flowing, property type (house, apartment, commercial), access details (address, unit number, parking, who will be on-site), and your insurance policy number if available. This helps your contractor arrive with the right equipment and crew.',
          },
        ]}
        relatedGuides={[
          {
            title: 'Water Damage Restoration Guide',
            href: '/guides/water-damage',
            description: 'Complete guide to the professional water damage restoration process.',
          },
          {
            title: 'Submit a Claim',
            href: '/claim',
            description: 'Get connected with IICRC-certified contractors in your area now.',
          },
          {
            title: 'How to Document Water Damage for Insurance',
            href: '/guides/insurance/document-water-damage-insurance',
            description: 'Step-by-step guide to documenting damage for your insurance claim.',
          },
        ]}
        cta={{ text: 'Get Emergency Help', href: '/claim' }}
      />
    </>
  );
}
