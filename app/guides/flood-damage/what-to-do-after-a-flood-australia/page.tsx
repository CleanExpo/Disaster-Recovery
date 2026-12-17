import { Metadata } from 'next';
import Script from 'next/script';
import { Waves } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { WATER_DAMAGE_AUTHOR } from '@/lib/guide-authors';
import {
  CODE_CLAIMS,
  CODE_COMPLAINTS,
  CODE_READ,
  GENERAL_INSURANCE_CODE_URL,
} from '@/lib/guide-insurance-code';
import { EPA_DRY_WITHIN } from '@/lib/guide-sources';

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

/*
 * Sourced sentences, each stated once (DR-1036).
 * NSW SES: https://www.ses.nsw.gov.au/during-emergency/during-flood (read 15/12/2026)
 * VICSES: https://www.ses.vic.gov.au/plan-and-stay-safe/emergencies/flood (read 15/12/2026)
 * NSW SES Recovery: https://www.ses.nsw.gov.au/recovery (read 15/12/2026, DR-1044)
 * NSW SES Electricity, gas and water safety:
 *   https://www.ses.nsw.gov.au/plan-and-prepare/electricity-gas-and-water-safety (read 15/12/2026)
 */
const SAFE_TO_RETURN =
  'If you were evacuated, do not return until emergency services say it is safe. In NSW, the State Emergency Service advises residents when it is safe to return to a flood-affected area.';
const STRUCTURE_AND_ASBESTOS =
  'After flash flooding, the NSW State Emergency Service advises making sure your property is structurally stable before you enter, checking windows, walls and the roof for damage, and being cautious of poisons, including asbestos.';
const FLOODWATER_CONTENTS =
  "Victoria's State Emergency Service warns that floodwater may contain sewage and debris, so avoid contact with it.";
const GAS_SAFETY =
  'The NSW State Emergency Service advises making sure the electricity and gas are turned off before going inside, having gas appliances and gas bottles that were exposed to floodwater inspected for safety before use, and not reconnecting a damaged or disconnected gas, electricity or water supply yourself.';
const PROTECTIVE_GEAR =
  'When cleaning up, the NSW State Emergency Service advises wearing suitable protective clothing, including sturdy boots, long pants and long sleeves, eye protection and gloves.';
const GENERATOR =
  "The NSW State Emergency Service advises against connecting a portable generator to your home's wiring unless a licensed electrician has installed a changeover switch.";

const howToSchema = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'What to Do After a Flood in Australia',
  description: 'Step-by-step flood recovery process for Australian homeowners and tenants.',
  supply: [
    { '@type': 'HowToSupply', name: 'Smartphone with camera' },
    { '@type': 'HowToSupply', name: 'Insurance policy documents' },
  ],
  step: [
    {
      '@type': 'HowToStep',
      position: 1,
      name: 'Confirm it is safe before entering',
      text: `${SAFE_TO_RETURN} ${STRUCTURE_AND_ASBESTOS} ${GAS_SAFETY} ${FLOODWATER_CONTENTS} ${PROTECTIVE_GEAR}`,
    },
    {
      '@type': 'HowToStep',
      position: 2,
      name: 'Photograph the damage before cleaning up',
      text: 'Photograph and video every room, ceiling, floor, wall, and affected item before removing water or cleaning up.',
    },
    {
      '@type': 'HowToStep',
      position: 3,
      name: 'Notify your insurer',
      text: `Contact your insurer as soon as possible after discovering flood damage, and check whether your policy requires prompt notification. Ask whether they need to approve emergency make-safe work first. ${CODE_CLAIMS}`,
    },
    {
      '@type': 'HowToStep',
      position: 4,
      name: 'Arrange emergency water extraction and drying',
      text: `Request emergency water extraction and drying from an IICRC-certified restoration contractor as soon as it is safe. ${EPA_DRY_WITHIN}`,
    },
    {
      '@type': 'HowToStep',
      position: 5,
      name: 'Do not close up until drying is confirmed',
      text: 'Ask your contractor which areas, if any, need checking for hidden moisture, such as walls, subfloors or ceilings, and how they will check them. Do not replace flooring, repaint, or close up walls until your contractor confirms drying is complete.',
    },
    {
      '@type': 'HowToStep',
      position: 6,
      name: 'Ask whether anything needs cleaning, treatment or removal',
      text: 'Ask your contractor whether surfaces that contacted floodwater need cleaning or antimicrobial treatment, and whether any materials need to be removed rather than dried.',
    },
    {
      '@type': 'HowToStep',
      position: 7,
      name: 'Watch for mould and manage your insurance claim',
      text: `In the weeks after the event, tell your contractor if you see mould or notice a musty smell. Give your insurer the drying records and scope of works from your contractor. If you are unhappy with how your claim is handled, make a complaint to your insurer. ${CODE_COMPLAINTS}`,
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
        text: `${SAFE_TO_RETURN} ${STRUCTURE_AND_ASBESTOS} ${GAS_SAFETY} ${FLOODWATER_CONTENTS} ${PROTECTIVE_GEAR} Contact your energy provider or a licensed electrician if you are unsure whether it is safe to use the power.`,
      },
    },
    {
      '@type': 'Question',
      name: 'Does my home insurance cover flood damage in Australia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Check your Product Disclosure Statement, or ask your insurer, to confirm what your policy covers.',
      },
    },
    {
      '@type': 'Question',
      name: 'How quickly should a flooded home be dried?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${EPA_DRY_WITHIN} That is why water extraction and drying should start as soon as it is safe.`,
      },
    },
    {
      '@type': 'Question',
      name: 'What should I ask about the water category?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ask your contractor whether they assess the category of water damage, and if so, which standard they use, such as the IICRC S500 water damage standard. If a category has been assessed, ask which one and whether it changes the work needed.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I clean up flood damage myself?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Wait until it is safe to return. ${FLOODWATER_CONTENTS} ${PROTECTIVE_GEAR} Ask a restoration contractor to check the property for moisture, and keep the records of any drying work in case your insurer asks for them.`,
      },
    },
    {
      '@type': 'Question',
      name: 'What should I do if my insurer is slow to respond after a flood?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${CODE_CLAIMS} If you are unhappy with how your claim is handled, make a complaint to your insurer. ${CODE_COMPLAINTS} ${CODE_READ}`,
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
            heading: 'Step 1 — Confirm It Is Safe Before Entering',
            body: (
              <div className="space-y-3 text-[color:var(--ag-text-muted)]">
                <p>{SAFE_TO_RETURN}</p>
                <p>{STRUCTURE_AND_ASBESTOS}</p>
                <p>{GAS_SAFETY}</p>
                <p>{FLOODWATER_CONTENTS}</p>
                <p>{PROTECTIVE_GEAR}</p>
                <p>
                  Contact your energy provider or a licensed electrician if you are unsure whether
                  it is safe to use the power. {GENERATOR}
                </p>
              </div>
            ),
          },
          {
            heading: 'Step 2 — Photograph the Damage Before Cleaning Up',
            body: (
              <div className="space-y-3 text-[color:var(--ag-text-muted)]">
                <p>
                  Before removing water, lifting carpet, or cleaning up, photograph and video every
                  affected room. Walk through the whole property, and capture ceilings, walls,
                  flooring, and every damaged item.
                </p>
                <div
                  style={{
                    background: 'rgba(29,78,216,0.15)',
                    border: '1px solid rgba(59,130,246,0.3)',
                    borderRadius: '0.5rem',
                    padding: '1rem',
                    fontSize: '0.875rem',
                    color: 'var(--ag-secondary-blue)',
                  }}
                >
                  <strong>Documentation checklist:</strong>
                  <ul className="mt-2 space-y-1 list-disc list-inside text-[color:var(--ag-text-muted)]">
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
              <div className="space-y-3 text-[color:var(--ag-text-muted)]">
                <p>
                  Contact your insurer as soon as practicable after discovering flood damage, and
                  check whether your policy requires prompt notification. Ask whether the insurer
                  needs to approve emergency make-safe work first, and do not delay that call.
                </p>
                <p>
                  {CODE_CLAIMS}{' '}
                  <a href={GENERAL_INSURANCE_CODE_URL}>
                    Read the General Insurance Code of Practice
                  </a>
                  .
                </p>
                <p>Send your insurer the photographs you took before cleaning up.</p>
              </div>
            ),
          },
          {
            heading: 'Step 4 — Arrange Emergency Water Extraction and Drying',
            body: (
              <div className="space-y-3 text-[color:var(--ag-text-muted)]">
                <p>
                  {EPA_DRY_WITHIN} Request emergency water extraction and drying from an
                  IICRC-certified restoration contractor as soon as it is safe.
                </p>
              </div>
            ),
          },
          {
            heading: 'Step 5 — Do Not Close Up Until Drying Is Confirmed',
            body: (
              <div className="space-y-3 text-[color:var(--ag-text-muted)]">
                <p>
                  Ask your contractor which areas, if any, need checking for hidden moisture, such
                  as walls, subfloors or ceilings, how they will check them, and how long they
                  expect drying to take after inspecting the damage.
                </p>
                <p>
                  Do not repaint, re-carpet, or close up walls until your restoration contractor
                  confirms that drying is complete.
                </p>
              </div>
            ),
          },
          {
            heading: 'Step 6 — Cleaning, Treatment and Removal',
            body: (
              <div className="space-y-3 text-[color:var(--ag-text-muted)]">
                <p>
                  Ask your contractor whether surfaces that contacted floodwater need cleaning or
                  antimicrobial treatment, and whether any materials need to be removed rather than
                  dried.
                </p>
              </div>
            ),
          },
          {
            heading: 'Step 7 — Watch for Mould and Manage Your Claim',
            body: (
              <div className="space-y-3 text-[color:var(--ag-text-muted)]">
                <p>
                  In the weeks after restoration, tell your contractor if you see mould or notice a
                  musty smell.
                </p>
                <p>
                  Give your insurer the drying records, moisture readings, and scope of works from
                  your contractor.
                </p>
                <p>
                  If you are unhappy with how your claim is handled, make a complaint to your
                  insurer in writing. {CODE_COMPLAINTS}{' '}
                  <a href={GENERAL_INSURANCE_CODE_URL}>
                    Read the General Insurance Code of Practice
                  </a>
                  .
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
            description: 'Request emergency water extraction from a restoration contractor.',
          },
          {
            title: 'Document Water Damage for Insurance',
            href: '/guides/insurance/document-water-damage-insurance',
            description: 'How to photograph and record water damage for your insurer.',
          },
          {
            title: 'Category 3 Water Damage Insurance',
            href: '/guides/insurance/category-3-water-damage-insurance',
            description: 'Our guide to Category 3 water damage and insurance claims.',
          },
          {
            title: 'When Your Insurer Delays Your Claim',
            href: '/guides/insurance/insurer-delays-your-claim',
            description: 'What to do if your insurer is slow to handle your claim.',
          },
          {
            title: 'What to Do After a Burst Pipe',
            href: '/guides/insurance/burst-pipe-insurance-claim',
            description: 'Insurance steps after a burst pipe.',
          },
        ]}
        cta={{ text: 'Lodge Emergency Claim', href: '/claim?service=flood' }}
      />
    </>
  );
}
