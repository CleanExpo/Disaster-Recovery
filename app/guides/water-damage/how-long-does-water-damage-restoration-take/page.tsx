import { Metadata } from 'next';
import { Clock } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { WATER_DAMAGE_AUTHOR } from '@/lib/guide-authors';
import {
  CODE_CLAIMS,
  CODE_COMPLAINTS,
  GENERAL_INSURANCE_CODE_URL,
} from '@/lib/guide-insurance-code';
import { EPA_DRY_WITHIN } from '@/lib/guide-sources';

export const metadata: Metadata = {
  title: 'How Long Does Water Damage Restoration Take? — 2025 Guide',
  description:
    'Water damage restoration typically takes 3–5 days for drying, plus 1–4 weeks for repairs. Ask your contractor for a timeline after they inspect the damage. The restoration stages explained.',
  keywords: [
    'how long does water damage restoration take',
    'water damage restoration timeline',
    'how long does flood restoration take',
    'water damage drying time',
    'structural drying timeline',
    'water damage repair time',
    'how long to dry out water damage',
    'water damage restoration process time',
    'flood restoration how long',
  ],
  alternates: {
    canonical:
      'https://disasterrecovery.com.au/guides/water-damage/how-long-does-water-damage-restoration-take',
  },
  openGraph: {
    title: 'How Long Does Water Damage Restoration Take?',
    description:
      '3–5 days drying, 1–4 weeks repairs. Timeline guide for water damage restoration in Australia.',
    type: 'article',
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How long does water damage restoration take?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Water damage restoration typically takes 3–5 days for structural drying, plus 1–4 weeks for repairs depending on scope. Emergency extraction takes 2–6 hours on the first day. Total project time from extraction to final completion is typically 1–3 weeks for standard residential water damage and 4–8 weeks for severe or Category 3 events.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long does it take to dry out a flooded house?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Drying out a flooded house typically takes 3–5 days. Severe flooding or Category 3 events may take 5–7 days. Ask your contractor for a timeline after they inspect the damage.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can water damage be fixed quickly?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ask your contractor whether they can do any make-safe work on their first visit. Structural drying typically takes 3–5 days. Do not close up walls or repaint until your contractor confirms drying is complete.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does Category 3 water damage take longer to restore?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ask your contractor whether the assessed category changes the work needed on your property, and if so, how. The typical ranges on this page put severe or Category 3 projects at 4–8 weeks.',
      },
    },
    {
      '@type': 'Question',
      name: 'What happens if water damage is not dried quickly enough?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${EPA_DRY_WITHIN} That is why extraction and drying should start as soon as it is safe.`,
      },
    },
    {
      '@type': 'Question',
      name: 'What records should I keep to show drying is complete?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ask your contractor to record the drying goal for each material and the readings taken against it. Keep these records with your photographs and the scope of works in case your insurer asks for them.',
      },
    },
  ],
};

interface TimelinePhase {
  phase: string;
  duration: string;
  colour: string;
  questions: string[];
}

const timelinePhases: TimelinePhase[] = [
  {
    phase: 'Emergency Response',
    duration: 'Day 1 — Hours 1–6',
    colour: '#EF4444',
    questions: [
      'When can a contractor attend?',
      'Are there any hazards, including electrical safety, that need checking first?',
      'Have you assessed the category of water damage, and if so, which category is it?',
      'Does any hidden moisture need checking, and if so, who will check it and how?',
      'Does carpet or underlay need to be lifted?',
    ],
  },
  {
    phase: 'Structural Drying',
    duration: 'Days 1–5',
    colour: '#F97316',
    questions: [
      'Will you take moisture readings, and how often?',
      'Will you set a drying goal for each material?',
      'Will any wall cavities or subfloors need to be opened?',
      'Will you give me copies of the drying records?',
    ],
  },
  {
    phase: 'Clearance',
    duration: 'Day 4–6 (after drying confirmed)',
    colour: '#EAB308',
    questions: [
      'Who, if anyone, has confirmed that drying is complete, and what records show it?',
      'Do any surfaces need antimicrobial treatment?',
      'Is any further testing needed?',
      'If drying equipment is used, when will it be removed?',
    ],
  },
  {
    phase: 'Structural Repairs',
    duration: 'Week 2–4 (after drying complete)',
    colour: '#22C55E',
    questions: [
      'Do any materials need to be replaced?',
      'If repairs are needed, who will carry them out, and when will they start?',
      'Will anyone sign off the work at handover, and if so, who?',
    ],
  },
];

const timelineFactors = [
  'The category of water damage',
  'How long the water sat before extraction started',
  'The size of the affected area',
  'The building materials affected',
  'Local humidity and temperature',
  'Whether your insurer needs an assessor visit or approval before work starts',
];

export default function HowLongWaterDamagePage() {
  return (
    <>
      <AgGuidePageTemplate
        category="Water Damage"
        title="How Long Does Water Damage Restoration Take?"
        subtitle="3–5 days for structural drying. 1–4 weeks for repairs. Total project time 1–3 weeks for standard events. Here are the stages and the questions to ask at each one."
        author={WATER_DAMAGE_AUTHOR}
        gradient="linear-gradient(135deg, #0C2340 0%, #0369A1 100%)"
        icon={<Clock className="h-10 w-10" />}
        lastReviewed="2026-04-10"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Guides', href: '/guides' },
          { label: 'Water Damage', href: '/guides/water-damage' },
          { label: 'How Long Does Restoration Take?' },
        ]}
        sections={[
          {
            heading: 'The Short Answer',
            body: (
              <div
                style={{
                  background: 'rgba(3,105,161,0.15)',
                  border: '1px solid rgba(56,189,248,0.3)',
                  borderRadius: '0.75rem',
                  padding: '1.5rem',
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                    gap: '1rem',
                  }}
                >
                  {[
                    { label: 'Emergency extraction', value: '2–6 hours', sub: 'Day 1' },
                    { label: 'Structural drying', value: '3–5 days', sub: 'Standard residential' },
                    { label: 'Severe / Cat 3 drying', value: '5–7 days', sub: 'Extended scope' },
                    {
                      label: 'Structural repairs',
                      value: '1–4 weeks',
                      sub: 'After drying complete',
                    },
                    {
                      label: 'Full project (standard)',
                      value: '1–3 weeks',
                      sub: 'Extraction to handover',
                    },
                    {
                      label: 'Full project (severe)',
                      value: '4–8 weeks',
                      sub: 'Cat 3 or major flood',
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        borderRadius: '0.5rem',
                        padding: '1rem',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0369A1' }}>
                        {item.value}
                      </div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--ag-primary-blue)',
                          fontWeight: 600,
                          marginTop: '0.25rem',
                        }}
                      >
                        {item.label}
                      </div>
                      <div
                        style={{
                          fontSize: '0.7rem',
                          color: 'var(--ag-text-muted)',
                          marginTop: '0.1rem',
                        }}
                      >
                        {item.sub}
                      </div>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--ag-text-muted)', marginTop: '1rem' }}>
                  These are typical ranges, not a commitment for your property. Ask your contractor
                  for a timeline after they inspect the damage.
                </p>
              </div>
            ),
          },
          {
            heading: 'Before Drying Is Confirmed',
            body: (
              <div
                style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.25)',
                  borderRadius: '0.5rem',
                  padding: '1rem',
                  fontSize: '0.875rem',
                }}
              >
                <strong style={{ color: '#B91C1C', display: 'block', marginBottom: '0.5rem' }}>
                  Do not do this until your contractor confirms drying is complete:
                </strong>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Close up wall cavities or install new plasterboard</li>
                  <li>Repaint walls or ceilings</li>
                  <li>Install new flooring or carpet</li>
                  <li>Replace insulation batts in cavities</li>
                </ul>
              </div>
            ),
          },
          {
            heading: 'Restoration Stages — Questions to Ask',
            body: (
              <div className="space-y-4">
                {timelinePhases.map((phase) => (
                  <div
                    key={phase.phase}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: `1px solid ${phase.colour}44`,
                      borderLeft: `4px solid ${phase.colour}`,
                      borderRadius: '0.5rem',
                      padding: '1.25rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '0.75rem',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <strong style={{ color: 'var(--ag-primary-blue)', fontSize: '1rem' }}>
                        {phase.phase}
                      </strong>
                      <span
                        style={{
                          background: `${phase.colour}22`,
                          color: 'var(--ag-primary-blue)',
                          padding: '0.2rem 0.75rem',
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                        }}
                      >
                        {phase.duration}
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {phase.questions.map((question) => (
                        <li
                          key={question}
                          style={{
                            display: 'flex',
                            gap: '0.5rem',
                            fontSize: '0.875rem',
                            color: 'var(--ag-text-muted)',
                          }}
                        >
                          <span style={{ color: phase.colour, flexShrink: 0 }}>→</span>
                          {question}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ),
          },
          {
            heading: 'What Affects the Timeline',
            body: (
              <div className="space-y-3">
                <p>
                  Ask your contractor which of these, if any, affect the timeline for your property:
                </p>
                <ul className="space-y-1 list-disc list-inside">
                  {timelineFactors.map((factor) => (
                    <li key={factor}>{factor}</li>
                  ))}
                </ul>
              </div>
            ),
          },
          {
            heading: 'Insurance and Timing — What to Know',
            body: (
              <div className="space-y-3">
                <p>
                  Ask your insurer whether emergency make-safe — including water extraction and
                  drying equipment — needs their approval first, and do not delay that call.{' '}
                  {EPA_DRY_WITHIN}
                </p>
                <p>
                  {CODE_CLAIMS} If you are unhappy with how your claim is handled, make a complaint
                  to your insurer. {CODE_COMPLAINTS}{' '}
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
            title: 'What to Do After a Flood',
            href: '/guides/flood-damage/what-to-do-after-a-flood-australia',
            description: 'Step-by-step flood recovery guide.',
          },
          {
            title: 'When Your Insurer Delays Your Claim',
            href: '/guides/insurance/insurer-delays-your-claim',
            description: 'What to do if your insurer is slow to handle your claim.',
          },
          {
            title: 'Water Damage Restoration',
            href: '/services/water-damage-restoration',
            description: 'Our water damage restoration service page.',
          },
        ]}
        cta={{ text: 'Lodge Emergency Claim', href: '/claim?service=water-damage' }}
      />
    </>
  );
}
