import { Metadata } from 'next';
import Script from 'next/script';
import { Waves } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { WATER_DAMAGE_AUTHOR } from '@/lib/guide-authors';
import {
  CODE_AFCA,
  CODE_ALTERNATIVE_TIMETABLE,
  CODE_CLAIM_DECISION,
  CODE_CLAIM_INFORMATION,
  CODE_COMPLAINT_DECISION,
} from '@/lib/guide-insurance-code';

export const metadata: Metadata = {
  title: 'What to Do After a Flood in Australia — Step-by-Step Guide 2025',
  description:
    'A step-by-step guide on what to do after a flood in Australia. Safety checks, insurance steps, water extraction, and how to prevent mould. Practical advice for homeowners and tenants.',
  keywords: [
    'what to do after a flood Australia',
    'flood recovery steps Australia',
    'after flood checklist',
    'flood water damage what to do',
    'flood insurance claim Australia',
    'after flood mould prevention',
    'flood damage recovery guide',
    'house flooded what to do',
    'home flooded Australia',
    'flood restoration Australia',
  ],
  alternates: {
    canonical:
      'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia',
  },
  openGraph: {
    title: 'What to Do After a Flood in Australia — Step-by-Step Guide 2025',
    description:
      'Step-by-step flood recovery guide for Australian homeowners and tenants. Safety, insurance, extraction, and mould prevention.',
    type: 'article',
  },
};

const howToSchema = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'What to Do After a Flood in Australia',
  description: 'Step-by-step flood recovery process for Australian homeowners and tenants.',
  supply: [
    { '@type': 'HowToSupply', name: 'Smartphone with camera' },
    { '@type': 'HowToSupply', name: 'Insurance policy documents' },
    { '@type': 'HowToSupply', name: 'Rubber gloves and boots (for contaminated water)' },
  ],
  step: [
    {
      '@type': 'HowToStep',
      position: 1,
      name: 'Confirm safety before entering',
      text: 'Do not re-enter a flooded property until electricity has been isolated at the mains. Check with your energy provider or an electrician if in doubt. Floodwater can carry sewage, bacteria and chemicals, so treat it as contaminated and wear waterproof gloves and boots. Check for structural damage, gas leaks, and unstable ceilings before entering.',
      url: 'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia#step-1',
    },
    {
      '@type': 'HowToStep',
      position: 2,
      name: 'Document all damage before touching anything',
      text: 'Photograph every room, ceiling, floor, wall, and affected item before removing water or cleaning up. A video walkthrough can help too. If your insurer asks for evidence of the damage, records made before cleanup show its full extent.',
      url: 'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia#step-2',
    },
    {
      '@type': 'HowToStep',
      position: 3,
      name: 'Notify your insurer immediately',
      text: `Contact your insurer as soon as possible after discovering flood damage, and check whether your policy requires prompt notification. Tell them you need emergency make-safe work to stop further damage, and ask whether they need to approve it first. ${CODE_CLAIM_INFORMATION}`,
      url: 'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia#step-3',
    },
    {
      '@type': 'HowToStep',
      position: 4,
      name: 'Begin emergency water extraction',
      text: 'Lodge an emergency claim with an IICRC-certified restoration contractor as soon as it is safe. Water can remain in carpet backing and subfloors after surfaces look dry. The US Environmental Protection Agency advises drying water-damaged areas within 24–48 hours to prevent mould growth.',
      url: 'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia#step-4',
    },
    {
      '@type': 'HowToStep',
      position: 5,
      name: 'Deploy structural drying equipment',
      text: 'After water extraction, drying usually involves dehumidifiers and air movers. Your contractor may use moisture meters and thermal imaging to find hidden moisture in walls and ceilings. How long drying takes depends on the water category, the building materials and the size of the affected area. Do not replace flooring, repaint, or close up walls until moisture readings confirm drying is complete.',
      url: 'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia#step-5',
    },
    {
      '@type': 'HowToStep',
      position: 6,
      name: 'Apply antimicrobial treatment',
      text: 'Your contractor will assess whether surfaces that contacted floodwater need cleaning and antimicrobial treatment, and which building materials cannot be dried and need to be removed and replaced.',
      url: 'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia#step-6',
    },
    {
      '@type': 'HowToStep',
      position: 7,
      name: 'Monitor for mould and manage your insurance claim',
      text: `Monitor for visible mould, musty odours, and elevated humidity in the weeks following the event. Give your insurer the drying records and scope of works from your contractor. If you are unhappy with how your claim is handled, make a complaint to your insurer. ${CODE_COMPLAINT_DECISION} ${CODE_AFCA}`,
      url: 'https://disasterrecovery.com.au/guides/flood-damage/what-to-do-after-a-flood-australia#step-7',
    },
  ],
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is it safe to enter my house after a flood?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Not until the electricity supply has been isolated at the mains. Floodwater can carry sewage, bacteria and chemicals, so treat it as contaminated and wear waterproof boots and gloves. Check for structural damage, gas leaks, and unstable ceilings before entering. Contact your energy provider if you are unsure whether power has been safely isolated.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does my home insurance cover flood damage in Australia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'It depends on your policy. Flood, storm, rainwater runoff and rising groundwater can be treated differently from one policy to the next. Read your Product Disclosure Statement carefully or contact your insurer to confirm exactly what is covered.',
      },
    },
    {
      '@type': 'Question',
      name: 'How quickly does mould grow after a flood?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The US Environmental Protection Agency advises drying water-damaged areas and items within 24–48 hours to prevent mould growth. That is why water extraction and drying should start as soon as it is safe.',
      },
    },
    {
      '@type': 'Question',
      name: 'What does the water category mean?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Restoration contractors assess the category of water damage under the IICRC S500 water damage standard. Your contractor assesses it on site and decides what containment, protective equipment and antimicrobial treatment the job needs.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I clean up flood damage myself?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'You can remove undamaged contents and open windows for ventilation once it is safe to enter. Moisture can stay in walls, subfloors and insulation after surfaces look dry, so ask a restoration contractor to check with moisture meters. Floodwater can be contaminated, so wear protective equipment if you handle anything it touched. Your insurer may also ask for records of the drying work, such as moisture readings.',
      },
    },
    {
      '@type': 'Question',
      name: 'What should I do if my insurer is slow to respond after a flood?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${CODE_CLAIM_INFORMATION} ${CODE_CLAIM_DECISION} ${CODE_ALTERNATIVE_TIMETABLE} If your insurer is not meeting these timeframes, make a complaint to your insurer. ${CODE_COMPLAINT_DECISION} ${CODE_AFCA}`,
      },
    },
  ],
};

export default function WhatToDoAfterFloodPage() {
  return (
    <>
      <Script
        id="flood-guide-howto-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <AgGuidePageTemplate
        category="Flood Damage"
        title="What to Do After a Flood in Australia"
        subtitle="A step-by-step guide for homeowners and tenants. Safety checks, insurance steps, water extraction, mould prevention — what to do and in what order."
        author={WATER_DAMAGE_AUTHOR}
        gradient="linear-gradient(135deg, #0C2340 0%, #1D4ED8 100%)"
        icon={<Waves className="h-10 w-10" />}
        lastReviewed="2026-04-10"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Guides', href: '/guides' },
          { label: 'Flood Damage', href: '/guides/flood-damage' },
          { label: 'What to Do After a Flood' },
        ]}
        sections={[
          {
            heading: 'Step 1 — Confirm Safety Before Entering',
            body: (
              <div id="step-1" className="space-y-3 text-gray-300">
                <p>
                  Do not re-enter a flooded property until electricity has been isolated at the
                  mains. Water and electricity together can be lethal. Contact your energy provider
                  or a licensed electrician if you are uncertain.
                </p>
                <p>
                  Floodwater from overflowing waterways, stormwater systems, or backed-up sewage can
                  carry sewage, bacteria and chemicals. Treat it as contaminated: wear waterproof
                  boots and gloves at a minimum. Your restoration contractor will assess the water
                  category under the IICRC S500 water damage standard.
                </p>
                <ul className="text-sm space-y-1 list-disc list-inside text-gray-400">
                  <li>
                    Check for visible structural damage — sagging ceilings, cracked walls, or
                    shifted foundations.
                  </li>
                  <li>
                    Check for gas smell — if present, leave immediately and call your gas provider.
                  </li>
                  <li>Do not use generators, power tools, or appliances in wet areas.</li>
                </ul>
              </div>
            ),
          },
          {
            heading: 'Step 2 — Document All Damage Before Touching Anything',
            body: (
              <div id="step-2" className="space-y-3 text-gray-300">
                <p>
                  Before removing water, lifting carpet, or cleaning up any damage — photograph and
                  video every affected room. Walk through the entire property systematically.
                  Capture ceilings, walls, flooring, structural elements, and every damaged or
                  destroyed item.
                </p>
                <p>
                  If your insurer asks for evidence of the damage, records made before cleanup show
                  its full extent. Once cleanup starts, that original state is gone.
                </p>
                <div
                  style={{
                    background: 'rgba(29,78,216,0.15)',
                    border: '1px solid rgba(59,130,246,0.3)',
                    borderRadius: '0.5rem',
                    padding: '1rem',
                    fontSize: '0.875rem',
                    color: '#93c5fd',
                  }}
                >
                  <strong>Documentation checklist:</strong>
                  <ul className="mt-2 space-y-1 list-disc list-inside text-gray-300">
                    <li>Photograph all four walls of every affected room from floor to ceiling.</li>
                    <li>Photograph flooring including any visible waterline marks.</li>
                    <li>Record the water level reached (mark on wall with tape if possible).</li>
                    <li>Photograph all damaged contents before moving them.</li>
                    <li>
                      Note the date and time you discovered the damage and when the event occurred.
                    </li>
                  </ul>
                </div>
              </div>
            ),
          },
          {
            heading: 'Step 3 — Notify Your Insurer',
            body: (
              <div id="step-3" className="space-y-3 text-gray-300">
                <p>
                  Contact your insurer as soon as practicable after discovering flood damage. Your
                  policy may require prompt notification. Ask whether the insurer needs to approve
                  emergency make-safe work first, and do not delay that call.
                </p>
                <p>
                  {CODE_CLAIM_INFORMATION} {CODE_CLAIM_DECISION} {CODE_ALTERNATIVE_TIMETABLE}
                </p>
                <p>
                  Tell your insurer you need emergency make-safe — including water extraction and
                  structural drying — to prevent escalating damage. Provide photographs as evidence
                  of the pre-cleanup state.
                </p>
              </div>
            ),
          },
          {
            heading: 'Step 4 — Begin Emergency Water Extraction',
            body: (
              <div id="step-4" className="space-y-3 text-gray-300">
                <p>
                  The US Environmental Protection Agency advises drying water-damaged areas within
                  24–48 hours to prevent mould growth. Lodge your claim with an IICRC-certified
                  restoration contractor as soon as it is safe.
                </p>
                <p>
                  Water can remain in carpet backing and subfloor cavities after surfaces look dry.
                  Moisture left in these places can lead to mould behind walls and under flooring.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  {[
                    { label: '24–48 hrs', note: 'Dry within this window to help prevent mould' },
                    {
                      label: 'Power off',
                      note: 'Isolate electricity at the mains before you re-enter',
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '0.5rem',
                        padding: '0.875rem',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ color: '#60a5fa', fontWeight: 700, fontSize: '1.25rem' }}>
                        {item.label}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                        {item.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            heading: 'Step 5 — Structural Drying',
            body: (
              <div id="step-5" className="space-y-3 text-gray-300">
                <p>
                  After water extraction, drying usually involves dehumidifiers and air movers. Your
                  contractor may use moisture meters and thermal imaging to find hidden moisture
                  inside walls and under flooring.
                </p>
                <p>
                  Do not repaint, re-carpet, or close up walls until your restoration contractor
                  confirms via moisture readings that drying is complete. Sealing over wet building
                  materials traps moisture and can lead to mould.
                </p>
                <p>
                  How long drying takes depends on the water category, the building materials and
                  the size of the affected area. Your contractor will tell you the expected
                  timeframe after inspecting the damage.
                </p>
              </div>
            ),
          },
          {
            heading: 'Step 6 — Antimicrobial Treatment',
            body: (
              <div id="step-6" className="space-y-3 text-gray-300">
                <p>
                  Your contractor will assess whether surfaces that contacted floodwater need
                  cleaning and antimicrobial treatment.
                </p>
                <p>
                  Building materials that cannot be dried, which can include insulation batts, some
                  particleboard and saturated plasterboard, are usually removed and replaced.
                </p>
              </div>
            ),
          },
          {
            heading: 'Step 7 — Monitor and Manage Your Claim',
            body: (
              <div id="step-7" className="space-y-3 text-gray-300">
                <p>
                  In the weeks following restoration, monitor for visible mould, musty odours, or
                  elevated indoor humidity. These can be signs that moisture was missed during
                  drying or that new moisture is getting in.
                </p>
                <p>
                  Give your insurer the drying records, moisture readings, and scope of works from
                  your contractor.
                </p>
                <p>
                  If your insurer is not meeting the Code of Practice timeframes, make a complaint
                  in writing. {CODE_COMPLAINT_DECISION} {CODE_AFCA}
                </p>
              </div>
            ),
          },
        ]}
        faqs={faqSchema.mainEntity.map((faq) => ({
          question: faq.name,
          answer: faq.acceptedAnswer.text,
        }))}
        relatedGuides={[
          {
            title: 'Emergency Water Extraction',
            href: '/services/emergency-water-extraction',
            description: 'Lodge an emergency claim for immediate water extraction dispatch.',
          },
          {
            title: 'Document Water Damage for Insurance',
            href: '/guides/insurance/document-water-damage-insurance',
            description:
              'Detailed guide on photographing and documenting flood damage for your insurer.',
          },
          {
            title: 'Category 3 Water Damage Insurance',
            href: '/guides/insurance/category-3-water-damage-insurance',
            description: 'How black water contamination affects your insurance claim and coverage.',
          },
          {
            title: 'When Your Insurer Delays Your Claim',
            href: '/guides/insurance/insurer-delays-your-claim',
            description:
              'Code of Practice timeframes and escalation steps if your insurer is slow.',
          },
          {
            title: 'What to Do After a Burst Pipe',
            href: '/guides/insurance/burst-pipe-insurance-claim',
            description: 'Insurance steps and restoration process for burst pipe flooding.',
          },
        ]}
        cta={{ text: 'Lodge Emergency Claim', href: '/claim?service=flood' }}
      />
    </>
  );
}
