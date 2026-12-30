import { Metadata } from 'next';
import { StructuredData } from '@/components/seo/StructuredData';
import {
  generateSEO,
  generateServiceSchema,
  generateFAQSchema,
  generateBreadcrumbSchema,
} from '@/lib/seo';
import { AgContentPageTemplate } from '@/components/antigravity';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';
import {
  Waves,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle,
  Droplets,
  Home,
  Thermometer,
  FileCheck,
  AlertCircle,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// SEO Metadata — flood damage restoration (national)
//
// Checked line by line 30 December 2026. Insurer acceptance, response times,
// prices, percentages and product registrations were removed because nothing in
// the repo or a public source supported them. The HowTo schema was removed too:
// it described steps and drying times that this page does not state.
// Guarded by src/lib/__tests__/flood-pages-claims.test.tsx.
// ---------------------------------------------------------------------------
export const metadata: Metadata = generateSEO({
  title: 'Flood Damage Restoration Australia',
  description:
    'Flood damage restoration by independent IICRC-certified contractors. What to do first, how the clean-up works and how to lodge a claim online.',
  keywords: [
    'flood damage restoration',
    'flood cleanup',
    'flood water extraction',
    'flood recovery Australia',
    'emergency flood response',
    'flood damage insurance claim',
    'flood remediation',
    'flash flood cleanup',
    'flood restoration services',
    'flood damage repair',
    'flood water removal',
    'flood decontamination',
  ],
  canonical: 'https://disasterrecovery.com.au/services/flood-damage-restoration',
  openGraph: {
    title: 'Flood Damage Restoration Australia',
    description:
      'What flood damage restoration involves, what to do first, and how to reach an independent IICRC-certified contractor.',
    images: [
      {
        url: '/images/generated/disaster-recovery/hero-water-damage.webp',
        alt: 'Water damage clean-up equipment in a flooded room',
      },
    ],
    type: 'website',
  },
});

// ---------------------------------------------------------------------------
// FAQ data (used in both schema and on-page section)
// ---------------------------------------------------------------------------
const floodFAQs = [
  {
    question: 'What are the different categories of flood water contamination?',
    answer:
      'The IICRC S500 standard uses three. Category 1 comes from a clean source, such as a burst supply pipe. Category 2 is significantly contaminated, such as washing machine or dishwasher overflow. Category 3 is grossly contaminated. River, creek and overland floodwater often carries sewage and chemicals, so it is commonly treated as Category 3. The contractor decides after inspecting the property.',
  },
  {
    question: 'Will my insurance cover flood damage restoration?',
    answer:
      'Cover depends on your policy, so check it with your insurer. Your IICRC-certified contractor bills you directly.',
  },
  {
    question: 'How long does it take to dry out a property after flooding?',
    answer:
      'It depends on how much water came in, how long it sat, what the building is made of and the weather. The contractor measures moisture as it dries, and repairs should wait until those readings show the structure is dry. Ask for dates in the written scope of works.',
  },
  {
    question: 'How quickly can mould grow after a flood?',
    answer:
      'Western Australia’s Department of Health says mould can grow within 24 to 48 hours in flood-affected homes with excess moisture. Clean and dry the home as soon as it is safe. If it has been wet for more than two days, assume mould may be there even if you cannot see it.',
  },
  {
    question: 'How much does flood damage restoration cost in Australia?',
    answer:
      'It depends on the depth of the water, how long it sat, how contaminated it was, the size of the area and how much has to be removed. The contractor tells you their call-out and make-safe fee before they start, and quotes any further work after inspecting the property. Cover depends on your policy, so check with your insurer.',
  },

  {
    question: 'What happens on the first visit?',
    answer: CALLOUT_FEE_EXPLAINER,
  },
  {
    question: 'Is it safe to enter my home after a flood?',
    answer:
      'Wait until authorities say it is safe to return. Check that power and gas are turned off before you go in. Wear long sleeves, long pants, gloves and rubber boots, because floodwater can carry sewage and chemicals. If the building looks damaged or has moved, stay out and ask an engineer or licensed builder to check it.',
  },
  {
    question: 'When can I return home after flood damage restoration?',
    answer:
      'When the home has been cleaned and dried, and power, gas and plumbing are safe to use. If the structure was affected, an engineer or licensed builder should check it first. Ask the contractor for the final moisture readings before you move back.',
  },
  {
    question: 'How is structural damage assessed after a flood?',
    answer:
      'The contractor looks at floors, walls, framing and the space under the house, and uses moisture meters to find what is still wet. Some also use thermal imaging. Damage to foundations or framing needs an engineer or licensed builder. The inspection helps decide what can be dried and what has to come out.',
  },
  {
    question: 'What should I do immediately after a flood?',
    answer:
      'Keep people safe first, and stay out of floodwater. Once it is safe to return, photograph every room and the height the water reached before you move or throw out anything. Then call your insurer. Start drying as soon as you can by opening doors and windows. If water came inside, leave the power off until an electrician has inspected it.',
  },
  {
    question: 'Do you service regional and rural areas after floods?',
    answer:
      'The online claim form accepts addresses in every Australian state and territory, including regional and rural areas. The contractor confirms timing for your area. After a widespread flood, contractors can be in short supply.',
  },
];

// ---------------------------------------------------------------------------
// Structured data — Service schema (national)
// ---------------------------------------------------------------------------
const floodServiceSchema = generateServiceSchema({
  name: 'Flood Damage Restoration',
  description:
    'Flood clean-up by independent IICRC-certified contractors: water and silt removal, decontamination, structural drying and repairs.',
  image: '/images/generated/disaster-recovery/hero-water-damage.webp',
  areaServed: ['Australia'],
});

// ---------------------------------------------------------------------------
// Structured data — Breadcrumb schema
// ---------------------------------------------------------------------------
const breadcrumbSchema = generateBreadcrumbSchema([
  { name: 'Home', url: 'https://disasterrecovery.com.au' },
  { name: 'Services', url: 'https://disasterrecovery.com.au/services' },
  {
    name: 'Flood Damage Restoration',
    url: 'https://disasterrecovery.com.au/services/flood-damage-restoration',
  },
]);

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------
export default function FloodDamageRestorationPage() {
  return (
    <>
      <StructuredData data={floodServiceSchema} />
      <StructuredData data={generateFAQSchema(floodFAQs)} />
      <StructuredData data={breadcrumbSchema} />

      <AgContentPageTemplate
        hero={{
          gradient: 'linear-gradient(135deg, #0C4A6E 0%, #0369A1 100%)',
          heroImage: '/images/generated/disaster-recovery/hero-water-damage.webp',
          icon: <Waves className="h-12 w-12" />,
          title: 'Flood Damage Restoration',
          subtitle:
            'Help after river, creek and overland flooding. Lodge a claim online and an independent IICRC-certified contractor confirms timing for your area.',
        }}
        cta={{ text: 'Get Emergency Help', href: '/claim' }}
        ctaImage="/images/generated/disaster-recovery/cta-water-damage.webp"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Flood Damage Restoration' },
        ]}
        stats={[
          { label: 'Contractors', value: 'IICRC-certified' },
          { label: 'Lodge a Claim', value: 'Online' },
          { label: 'Who Bills You', value: 'Your contractor' },
        ]}
        sections={[
          /* ------------------------------------------------------------ */
          /* 1. What it is and who does it                                  */
          /* ------------------------------------------------------------ */
          {
            heading: 'What Flood Damage Restoration Is',
            body: (
              <>
                <p>
                  Flood damage restoration is the work between the water going down and the rebuild.
                  Water and mud are removed, ruined materials are taken out, and what stays is
                  cleaned, dried and measured until it is dry enough to repair.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  Disaster Recovery does not do this work itself. We pass your claim to an
                  independent IICRC-certified contractor in the NRPG network. They contact you,
                  inspect the damage and bill you directly.
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.5rem',
                    marginTop: '1.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <Clock
                      style={{ flexShrink: 0, width: '1.5rem', height: '1.5rem', color: '#0369A1' }}
                    />
                    <div>
                      <strong>Water Removal</strong>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.95rem' }}>
                        Pumps and extractors clear standing water and mud. The contractor confirms
                        timing for your area.
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <AlertTriangle
                      style={{ flexShrink: 0, width: '1.5rem', height: '1.5rem', color: '#D97706' }}
                    />
                    <div>
                      <strong>Contamination Check</strong>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.95rem' }}>
                        The contractor inspects first, then explains which water category applies
                        and why.
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <FileCheck
                      style={{ flexShrink: 0, width: '1.5rem', height: '1.5rem', color: '#059669' }}
                    />
                    <div>
                      <strong>Records of the Damage</strong>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.95rem' }}>
                        Ask for photos, a list of what was removed, and the moisture readings with
                        dates.
                      </p>
                    </div>
                  </div>
                </div>

                <p
                  style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    background: 'rgba(12, 74, 110, 0.08)',
                    borderRadius: '0.5rem',
                    borderLeft: '4px solid #0369A1',
                  }}
                >
                  <strong>Dry it as soon as it is safe.</strong> Mould can grow within 24 to 48
                  hours in flood-affected homes with excess moisture. Source: Western Australia’s
                  Department of Health,{' '}
                  <a
                    href="https://www.health.wa.gov.au/~/media/Corp/Documents/Health-for/Mould/Guidelines-for-Managing-Mould-and-Dampness-Related-Public-Health-Risks-in-BuildingsV20.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Guidelines for managing mould and dampness
                  </a>
                  .
                </p>
              </>
            ),
          },

          /* ------------------------------------------------------------ */
          /* 2. Flood Water Categories                                     */
          /* ------------------------------------------------------------ */
          {
            heading: 'Understanding Flood Water Categories',
            background: 'light',
            body: (
              <>
                <p>
                  Not all water is the same. The IICRC S500 standard sorts water damage into three
                  categories by how contaminated the water is. The category affects what can be
                  cleaned, what has to be removed and how people are protected while they work.
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1.5rem',
                    marginTop: '1.5rem',
                  }}
                >
                  {/* Category 1 */}
                  <div
                    style={{
                      padding: '1.25rem',
                      background: 'white',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(0,0,0,0.06)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <Droplets style={{ width: '1.25rem', height: '1.25rem', color: '#0EA5E9' }} />
                      <strong style={{ color: '#0369A1' }}>Category 1 — Clean Water</strong>
                    </div>
                    <p style={{ fontSize: '0.95rem', margin: 0 }}>
                      Water from a clean source, such as a broken supply pipe. It can become more
                      contaminated the longer it sits and the more it touches.
                    </p>
                    <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.5rem' }}>
                      <strong>Examples:</strong> Burst mains pipe, leaking tap, overflowing bath
                    </p>
                  </div>

                  {/* Category 2 */}
                  <div
                    style={{
                      padding: '1.25rem',
                      background: 'white',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(0,0,0,0.06)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <AlertCircle
                        style={{ width: '1.25rem', height: '1.25rem', color: '#D97706' }}
                      />
                      <strong style={{ color: '#92400E' }}>Category 2 — Grey Water</strong>
                    </div>
                    <p style={{ fontSize: '0.95rem', margin: 0 }}>
                      Significantly contaminated water that could make people ill if they touch or
                      swallow it. Some soaked materials may have to be removed.
                    </p>
                    <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.5rem' }}>
                      <strong>Examples:</strong> Washing machine overflow, dishwasher leak, aquarium
                      rupture
                    </p>
                  </div>

                  {/* Category 3 */}
                  <div
                    style={{
                      padding: '1.25rem',
                      background: 'white',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(0,0,0,0.06)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <AlertTriangle
                        style={{ width: '1.25rem', height: '1.25rem', color: '#DC2626' }}
                      />
                      <strong style={{ color: '#991B1B' }}>Category 3 — Black Water</strong>
                    </div>
                    <p style={{ fontSize: '0.95rem', margin: 0 }}>
                      Grossly contaminated water that can carry sewage, chemicals and other harmful
                      substances. River, creek and overland floodwater is commonly treated this way.
                      Soft and absorbent materials soaked by it usually have to be removed.
                    </p>
                    <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.5rem' }}>
                      <strong>Examples:</strong> River flooding, storm surge, sewage backup,
                      ground-surface water
                    </p>
                  </div>
                </div>

                <p style={{ marginTop: '1.25rem', fontSize: '0.95rem' }}>
                  Not all storm water is Category 3. The IICRC said in{' '}
                  <a
                    href="https://iicrc.org/wp-content/uploads/2026/04/Weather-Related-Position-Statement_2026.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    a 2026 position statement
                  </a>{' '}
                  that wind-driven rain and other weather-related water is not automatically in that
                  category. The contractor should inspect first and explain the category they
                  choose.
                </p>
              </>
            ),
          },

          /* ------------------------------------------------------------ */
          /* 3. How Flood Damage Restoration Works                         */
          /* ------------------------------------------------------------ */
          {
            heading: 'How Flood Damage Restoration Works',
            body: (
              <>
                <p>
                  These are the usual stages. How long each one takes depends on the property, so
                  ask for dates in the written scope of works.
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.25rem',
                    marginTop: '1.5rem',
                  }}
                >
                  {[
                    {
                      step: '1',
                      title: 'Inspection and Water Removal',
                      description:
                        'The contractor checks how contaminated the water was, how high it reached and what it soaked into. Standing water is pumped out and mud is cleared.',
                      icon: (
                        <Waves style={{ width: '1.25rem', height: '1.25rem', color: 'white' }} />
                      ),
                      colour: '#0369A1',
                    },
                    {
                      step: '2',
                      title: 'Removal and Cleaning',
                      description:
                        'Contaminated carpet, insulation and plasterboard are taken out. Frames, slabs and hard surfaces are then cleaned and disinfected before drying starts.',
                      icon: (
                        <Shield style={{ width: '1.25rem', height: '1.25rem', color: 'white' }} />
                      ),
                      colour: '#059669',
                    },
                    {
                      step: '3',
                      title: 'Structural Drying',
                      description:
                        'Air movers and dehumidifiers run while moisture is measured in floors and walls. Sealing walls or floors that are still wet can trap moisture and lead to mould.',
                      icon: (
                        <Thermometer
                          style={{ width: '1.25rem', height: '1.25rem', color: 'white' }}
                        />
                      ),
                      colour: '#0284C7',
                    },
                    {
                      step: '4',
                      title: 'Repairs',
                      description:
                        'New linings, floors and cabinets are quoted separately and wait until readings show the structure is dry.',
                      icon: (
                        <Home style={{ width: '1.25rem', height: '1.25rem', color: 'white' }} />
                      ),
                      colour: '#7C3AED',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
                    >
                      <div
                        style={{
                          flexShrink: 0,
                          width: '2.75rem',
                          height: '2.75rem',
                          borderRadius: '50%',
                          background: item.colour,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontWeight: 700,
                          fontSize: '1.1rem',
                        }}
                      >
                        {item.step}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          <strong>{item.title}</strong>
                        </div>
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.95rem' }}>
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ),
          },

          /* ------------------------------------------------------------ */
          /* 4. Flood Damage Insurance Claims                              */
          /* ------------------------------------------------------------ */
          {
            heading: 'Flood Damage Insurance Claims',
            background: 'light',
            body: (
              <>
                <p>
                  Speak to your insurer before you throw anything out or start repairs. If something
                  is an immediate health hazard, such as spoiled food, photograph it and dispose of
                  it straight away. Cover depends on your policy, and flood and storm can be treated
                  separately, so check your product disclosure statement or ask your insurer.
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.25rem',
                    marginTop: '1.5rem',
                  }}
                >
                  {[
                    {
                      icon: (
                        <FileCheck
                          style={{ width: '1.5rem', height: '1.5rem', color: '#0369A1' }}
                        />
                      ),
                      title: 'Your Photos',
                      text: 'Photograph every room and the height the water reached. Keep your photos on your phone to show the contractor and your insurer.',
                    },
                    {
                      icon: (
                        <Shield style={{ width: '1.5rem', height: '1.5rem', color: '#0369A1' }} />
                      ),
                      title: 'A Written Scope of Works',
                      text: 'Ask the contractor for a written scope that lists what will be removed, cleaned, dried and repaired. Repairs are quoted separately.',
                    },
                    {
                      icon: (
                        <CheckCircle
                          style={{ width: '1.5rem', height: '1.5rem', color: '#0369A1' }}
                        />
                      ),
                      title: 'Who Bills You',
                      text: 'Your IICRC-certified contractor bills you directly.',
                    },
                    {
                      icon: (
                        <Clock style={{ width: '1.5rem', height: '1.5rem', color: '#0369A1' }} />
                      ),
                      title: 'Lodging Your Claim',
                      text: 'Lodge a claim online and a qualified local NRPG contractor will contact you. The contractor confirms timing for your area.',
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}
                    >
                      <div style={{ flexShrink: 0, marginTop: '0.1rem' }}>{item.icon}</div>
                      <div>
                        <strong>{item.title}</strong>
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.95rem' }}>{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ),
          },

          /* ------------------------------------------------------------ */
          /* 5. Health & Safety After Flooding                             */
          /* ------------------------------------------------------------ */
          {
            heading: 'Health & Safety After Flooding',
            body: (
              <>
                <p>
                  Some risks stay after the water has gone. These points come from Queensland
                  Government advice on{' '}
                  <a
                    href="https://www.qld.gov.au/community/disasters-emergencies/disasters/phys-health-wellbeing/floodwater-contamination"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    floodwater contamination
                  </a>
                  ,{' '}
                  <a
                    href="https://www.qld.gov.au/community/disasters-emergencies/disasters/rebuilding-cleaning/returning-home/return-to-buildings"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    returning to affected buildings
                  </a>
                  ,{' '}
                  <a
                    href="https://www.qld.gov.au/community/disasters-emergencies/disasters/phys-health-wellbeing/mould"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    mould
                  </a>
                  ,{' '}
                  <a
                    href="https://www.qld.gov.au/emergency/dealing-disasters/disaster-types/flood/flood-prepare/flood-insurance"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    flood insurance
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://www.qbcc.qld.gov.au/news/dont-risk-further-damage-unlicensed-building-work"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    repairs after a disaster
                  </a>
                  . Your own state may give different advice.
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1.5rem',
                    marginTop: '1.5rem',
                  }}
                >
                  {/* Contamination Risks */}
                  <div
                    style={{
                      padding: '1.25rem',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(220, 38, 38, 0.2)',
                      background: 'rgba(254, 242, 242, 0.5)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <AlertTriangle
                        style={{ width: '1.25rem', height: '1.25rem', color: '#DC2626' }}
                      />
                      <strong style={{ color: '#991B1B' }}>Contamination Risks</strong>
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '1.25rem',
                        fontSize: '0.95rem',
                        lineHeight: 1.7,
                      }}
                    >
                      <li>Floodwater can carry sewage and chemicals</li>
                      <li>Wear long sleeves, long pants, gloves and rubber boots</li>
                      <li>Keep cuts covered</li>
                      <li>Throw out food that touched floodwater</li>
                    </ul>
                  </div>

                  {/* Mould Prevention */}
                  <div
                    style={{
                      padding: '1.25rem',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(217, 119, 6, 0.2)',
                      background: 'rgba(255, 251, 235, 0.5)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <Droplets style={{ width: '1.25rem', height: '1.25rem', color: '#D97706' }} />
                      <strong style={{ color: '#92400E' }}>Preventing Mould</strong>
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '1.25rem',
                        fontSize: '0.95rem',
                        lineHeight: 1.7,
                      }}
                    >
                      <li>Open doors and windows to dry the area as quickly as you can</li>
                      <li>
                        Mould can affect health, especially for people with asthma or allergies
                      </li>
                      <li>
                        Expect to throw out mattresses, carpet and other absorbent items that
                        floodwater soaked. Anything absorbent that cannot be cleaned easily must go
                        once it has been wet for more than two days
                      </li>
                      <li>
                        Leave air conditioners off until a technician has checked any unit that got
                        wet
                      </li>
                    </ul>
                  </div>

                  {/* Electrical Safety */}
                  <div
                    style={{
                      padding: '1.25rem',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(3, 105, 161, 0.2)',
                      background: 'rgba(240, 249, 255, 0.5)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <AlertCircle
                        style={{ width: '1.25rem', height: '1.25rem', color: '#0369A1' }}
                      />
                      <strong style={{ color: '#0C4A6E' }}>Electrical & Structural Safety</strong>
                    </div>
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: '1.25rem',
                        fontSize: '0.95rem',
                        lineHeight: 1.7,
                      }}
                    >
                      <li>Check that power and gas are off before you go in</li>
                      <li>
                        If water came inside, leave the power off until an electrician has inspected
                        it
                      </li>
                      <li>
                        Ask an engineer or licensed builder to check a building that looks damaged
                      </li>
                    </ul>
                  </div>
                </div>
              </>
            ),
          },

          /* ------------------------------------------------------------ */
          /* 6. Equipment & Technology                                     */
          /* ------------------------------------------------------------ */
          {
            heading: 'Equipment a Contractor May Use',
            background: 'light',
            body: (
              <>
                <p>
                  The equipment depends on the property. Ask the contractor what they plan to use
                  and why.
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '1.25rem',
                    marginTop: '1.5rem',
                  }}
                >
                  {[
                    {
                      title: 'Submersible Pumps',
                      description:
                        'Pumps move standing water and mud out of rooms, basements and the space under the house.',
                    },
                    {
                      title: 'Dehumidifiers',
                      description:
                        'Dehumidifiers take moisture out of the air so wet materials can dry.',
                    },
                    {
                      title: 'Moisture Meters',
                      description:
                        'Moisture meters measure how wet floors and walls are. Thermal imaging can help show where to measure.',
                    },
                    {
                      title: 'Cleaning and Disinfecting',
                      description:
                        'Hard surfaces are cleaned, then disinfected. Ask which product will be used and when the area is safe to use again.',
                    },
                    {
                      title: 'Air Movers & Scrubbers',
                      description:
                        'Air movers push air across wet surfaces to speed up drying. Filtered air scrubbers can catch dust and mould particles while work is done.',
                    },
                    {
                      title: 'Cavity Drying',
                      description:
                        'Hoses or panels push or draw air through wall cavities and other spaces that normal air movers cannot reach.',
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '1.25rem',
                        background: 'white',
                        borderRadius: '0.75rem',
                        border: '1px solid rgba(0,0,0,0.06)',
                      }}
                    >
                      <strong
                        style={{ display: 'block', marginBottom: '0.5rem', color: '#0C4A6E' }}
                      >
                        {item.title}
                      </strong>
                      <p style={{ margin: 0, fontSize: '0.95rem' }}>{item.description}</p>
                    </div>
                  ))}
                </div>
              </>
            ),
          },

          /* ------------------------------------------------------------ */
          /* 7. Areas We Service                                           */
          /* ------------------------------------------------------------ */
          {
            heading: 'Where You Can Lodge a Claim',
            body: (
              <>
                <p>
                  The online claim form accepts property addresses in every state and territory. The
                  contractor confirms timing for your area. These are some of the places it covers.
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                    marginTop: '1.5rem',
                  }}
                >
                  {[
                    {
                      state: 'NSW',
                      cities: 'Sydney, Newcastle, Wollongong, Central Coast, Lismore',
                    },
                    { state: 'VIC', cities: 'Melbourne, Geelong, Ballarat, Bendigo, Shepparton' },
                    {
                      state: 'QLD',
                      cities:
                        'Brisbane, Gold Coast, Sunshine Coast, Townsville, Cairns, Rockhampton',
                    },
                    { state: 'WA', cities: 'Perth, Fremantle, Mandurah, Bunbury, Geraldton' },
                    { state: 'SA', cities: 'Adelaide, Mount Gambier, Port Augusta, Murray Bridge' },
                    { state: 'TAS', cities: 'Hobart, Launceston, Devonport, Burnie' },
                    { state: 'NT', cities: 'Darwin, Alice Springs, Katherine, Palmerston' },
                    { state: 'ACT', cities: 'Canberra, Belconnen, Tuggeranong, Woden Valley' },
                  ].map((region) => (
                    <div
                      key={region.state}
                      style={{
                        padding: '1rem',
                        background: 'rgba(12, 74, 110, 0.04)',
                        borderRadius: '0.5rem',
                      }}
                    >
                      <strong
                        style={{ color: '#0C4A6E', display: 'block', marginBottom: '0.25rem' }}
                      >
                        {region.state}
                      </strong>
                      <span style={{ fontSize: '0.9rem' }}>{region.cities}</span>
                    </div>
                  ))}
                </div>

                <p style={{ marginTop: '1.25rem', fontSize: '0.95rem' }}>
                  In Brisbane? Read{' '}
                  <a href="/flood-damage-restoration-brisbane">
                    flood damage restoration in Brisbane
                  </a>{' '}
                  for local flood history and Queensland repair rules.
                </p>
              </>
            ),
          },

          /* ------------------------------------------------------------ */
          /* 8. Frequently Asked Questions                                 */
          /* ------------------------------------------------------------ */
          {
            heading: 'Frequently Asked Questions',
            background: 'light',
            body: (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {floodFAQs.map((faq, i) => (
                  <details
                    key={i}
                    style={{
                      padding: '1.25rem',
                      background: 'white',
                      borderRadius: '0.75rem',
                      border: '1px solid rgba(0,0,0,0.06)',
                      cursor: 'pointer',
                    }}
                  >
                    <summary style={{ fontWeight: 600, fontSize: '1.05rem', color: '#0C4A6E' }}>
                      {faq.question}
                    </summary>
                    <p style={{ margin: '0.75rem 0 0', fontSize: '0.95rem', lineHeight: 1.65 }}>
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            ),
          },
        ]}
        relatedPages={[
          {
            title: 'Water Damage Restoration',
            href: '/services/water-damage-restoration',
            description:
              'Burst pipes, leaks and other water damage that did not come from a flood.',
          },
          {
            title: 'Storm Damage Restoration',
            href: '/services/storm-damage-restoration',
            description: 'Roof, window and water damage after a storm.',
          },
          {
            title: 'Mould Remediation',
            href: '/services/mould-remediation',
            description: 'What to do about mould after a flood or leak.',
          },
          {
            title: 'Sewage Cleanup',
            href: '/services/sewage-cleanup',
            description: 'Sewage clean-up and decontamination by IICRC-certified contractors.',
          },
          {
            title: 'Flood Damage Cost Guide',
            href: '/guides/cost-guides/how-much-flood-damage-restoration-cost',
            description: 'What affects the cost of flood damage restoration.',
          },
        ]}
      />
    </>
  );
}
