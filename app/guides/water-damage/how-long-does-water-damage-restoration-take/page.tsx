import { Metadata } from 'next';
import { Clock } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { WATER_DAMAGE_AUTHOR } from '@/lib/guide-authors';
import {
  CODE_ALTERNATIVE_TIMETABLE,
  CODE_CLAIM_DECISION,
  CODE_CLAIM_INFORMATION,
} from '@/lib/guide-insurance-code';

export const metadata: Metadata = {
  title: 'How Long Does Water Damage Restoration Take? — 2025 Guide',
  description:
    'Water damage restoration typically takes 3–5 days for drying, plus 1–4 weeks for repairs. Exact timeline depends on water category, affected area, and structural scope. The restoration process explained.',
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
      '3–5 days drying, 1–4 weeks repairs. Complete timeline guide for water damage restoration in Australia.',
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
        text: 'Drying out a flooded house typically takes 3–5 days with drying equipment such as dehumidifiers and air movers. Severe flooding or Category 3 events may take 5–7 days. Moisture can stay hidden in wall cavities, subfloors and structural materials after surfaces look dry, and hidden moisture can lead to mould.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can water damage be fixed quickly?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Emergency make-safe work, such as extraction and setting up drying equipment, usually starts when the contractor first attends. Structural drying takes longer — it typically takes 3–5 days to dry building materials. Closing up walls or repainting before drying is complete can trap moisture and lead to mould.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does Category 3 water damage take longer to restore?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'It often does. For Category 3 water damage, your contractor assesses what containment, protective equipment and antimicrobial treatment are needed, and porous materials that cannot be cleaned may have to be removed. That extra work can add time; total restoration time for Category 3 events is typically 2–6 weeks depending on scope.',
      },
    },
    {
      '@type': 'Question',
      name: 'What happens if water damage is not dried quickly enough?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The US Environmental Protection Agency advises drying water-damaged areas and items within 24–48 hours to prevent mould growth. That is why extraction and drying should start as soon as it is safe.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does an insurer know when restoration is complete?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: "Your contractor's drying records can show the moisture readings taken during drying. Ask your contractor to record the drying goal for each material and the readings that show each goal was met. Your insurer may ask for these records together with photographs and the scope of works.",
      },
    },
  ],
};

interface TimelinePhase {
  phase: string;
  duration: string;
  colour: string;
  steps: string[];
}

const timelinePhases: TimelinePhase[] = [
  {
    phase: 'Emergency Response',
    duration: 'Day 1 — Hours 1–6',
    colour: '#EF4444',
    steps: [
      'Contractor attends once one is confirmed for your area',
      'Hazard check, including electrical safety and the water category',
      'Moisture mapping, which may include thermal imaging',
      'Water extraction',
      'Carpet and underlay lifted where needed',
      'Drying equipment set up after extraction',
    ],
  },
  {
    phase: 'Structural Drying',
    duration: 'Days 1–5',
    colour: '#F97316',
    steps: [
      'Moisture readings taken regularly',
      'Equipment adjusted as readings change',
      'Wall cavities or subfloors opened where readings stay high',
      'Drying records kept',
    ],
  },
  {
    phase: 'Clearance',
    duration: 'Day 4–6 (after drying confirmed)',
    colour: '#EAB308',
    steps: [
      'Final moisture readings checked against the drying goals',
      'Antimicrobial treatment of affected surfaces where needed',
      'Further testing where the contractor considers it necessary',
      'Final readings photographed',
      'Equipment removed',
    ],
  },
  {
    phase: 'Structural Repairs',
    duration: 'Week 2–4 (after drying complete)',
    colour: '#22C55E',
    steps: [
      'Replacement of non-restorable materials (plasterboard, insulation, carpet)',
      'Repainting of affected walls and ceilings',
      'Flooring replacement where required',
      'Cabinetry and fixtures reinstated',
      'Final trades sign-off and property handover',
    ],
  },
];

export default function HowLongWaterDamagePage() {
  return (
    <>
      <AgGuidePageTemplate
        category="Water Damage"
        title="How Long Does Water Damage Restoration Take?"
        subtitle="3–5 days for structural drying. 1–4 weeks for repairs. Total project time 1–3 weeks for standard events. Here is what usually happens at each stage."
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
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#38BDF8' }}>
                        {item.value}
                      </div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          color: '#fff',
                          fontWeight: 600,
                          marginTop: '0.25rem',
                        }}
                      >
                        {item.label}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.1rem' }}>
                        {item.sub}
                      </div>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '1rem' }}>
                  These are typical ranges, not a commitment for your property. Your contractor will
                  give you a timeline after inspecting the damage.
                </p>
              </div>
            ),
          },
          {
            heading: 'Why Drying Takes Time',
            body: (
              <div className="space-y-4 text-gray-300">
                <p>
                  Drying draws moisture out of timber, concrete and plasterboard into the air, where
                  dehumidifiers remove it. This takes time, and the equipment usually runs
                  continuously until readings show the materials are dry.
                </p>
                <p>
                  Attempting to accelerate by closing up walls, repainting, or relaying flooring
                  before readings confirm drying is complete can trap moisture. That trapped
                  moisture can lead to mould, requiring the restoration to be reopened — at greater
                  cost.
                </p>
                <div
                  style={{
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.25)',
                    borderRadius: '0.5rem',
                    padding: '1rem',
                    fontSize: '0.875rem',
                  }}
                >
                  <strong style={{ color: '#fca5a5', display: 'block', marginBottom: '0.5rem' }}>
                    Do not do this before drying is confirmed complete:
                  </strong>
                  <ul className="space-y-1 list-disc list-inside text-gray-400">
                    <li>Close up wall cavities or install new plasterboard</li>
                    <li>Repaint walls or ceilings</li>
                    <li>Install new flooring or carpet</li>
                    <li>Replace insulation batts in cavities</li>
                  </ul>
                </div>
              </div>
            ),
          },
          {
            heading: 'Full Restoration Timeline — Phase by Phase',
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
                      <strong style={{ color: '#fff', fontSize: '1rem' }}>{phase.phase}</strong>
                      <span
                        style={{
                          background: `${phase.colour}22`,
                          color: phase.colour,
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
                      {phase.steps.map((step) => (
                        <li
                          key={step}
                          style={{
                            display: 'flex',
                            gap: '0.5rem',
                            fontSize: '0.875rem',
                            color: '#94a3b8',
                          }}
                        >
                          <span style={{ color: phase.colour, flexShrink: 0 }}>→</span>
                          {step}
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
              <div className="space-y-3 text-gray-300">
                <p>Several factors can extend or compress total restoration time:</p>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                    gap: '0.75rem',
                  }}
                >
                  {[
                    {
                      factor: 'Water category',
                      detail:
                        'More contaminated water can need extra work, such as containment, cleaning and removing affected materials, which can add time.',
                    },
                    {
                      factor: 'Time before extraction starts',
                      detail:
                        'The longer water sits, the deeper it moves into structural materials, and the longer drying usually takes.',
                    },
                    {
                      factor: 'Affected area size',
                      detail: 'Larger affected areas usually take longer to dry.',
                    },
                    {
                      factor: 'Building materials',
                      detail:
                        'Some materials, such as concrete slabs and timber subfloors, can hold moisture longer than others.',
                    },
                    {
                      factor: 'Climate and humidity',
                      detail:
                        'Local humidity and temperature affect how quickly materials dry. Your contractor sets up the equipment for the conditions.',
                    },
                    {
                      factor: 'Insurer access requirements',
                      detail:
                        'If the insurer requires their own assessor visit before repairs begin, this can extend the repair phase — not the drying phase.',
                    },
                  ].map((item) => (
                    <div
                      key={item.factor}
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.07)',
                        borderRadius: '0.5rem',
                        padding: '0.875rem',
                      }}
                    >
                      <strong
                        style={{
                          color: '#38BDF8',
                          display: 'block',
                          fontSize: '0.875rem',
                          marginBottom: '0.35rem',
                        }}
                      >
                        {item.factor}
                      </strong>
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem', lineHeight: 1.6 }}>
                        {item.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            heading: 'Insurance and Timing — What to Know',
            body: (
              <div className="space-y-3 text-gray-300">
                <p>
                  Ask your insurer whether emergency make-safe — including water extraction and
                  drying equipment — needs their approval first, and do not delay that call. The US
                  Environmental Protection Agency advises drying water-damaged areas within 24–48
                  hours to prevent mould growth.
                </p>
                <p>
                  {CODE_CLAIM_INFORMATION} {CODE_CLAIM_DECISION} {CODE_ALTERNATIVE_TIMETABLE} If
                  your insurer is not meeting these timeframes, you can make a complaint to your
                  insurer.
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
            description: 'Lodge an emergency claim — priority dispatch.',
          },
          {
            title: 'What to Do After a Flood',
            href: '/guides/flood-damage/what-to-do-after-a-flood-australia',
            description: 'Step-by-step flood recovery guide.',
          },
          {
            title: 'When Your Insurer Delays Your Claim',
            href: '/guides/insurance/insurer-delays-your-claim',
            description: 'GICP timeframes and how to escalate.',
          },
          {
            title: 'Water Damage Restoration',
            href: '/services/water-damage-restoration',
            description: 'Full water damage restoration service.',
          },
        ]}
        cta={{ text: 'Lodge Emergency Claim', href: '/claim?service=water-damage' }}
      />
    </>
  );
}
