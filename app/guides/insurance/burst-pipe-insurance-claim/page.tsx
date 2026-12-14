import { Metadata } from 'next';
import { PipetteIcon } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { INSURANCE_GUIDE_AUTHOR } from '@/lib/guide-authors';

export const metadata: Metadata = {
  title: 'Burst Pipe Insurance Claim Australia — What Is Covered & What to Do',
  description:
    'Understand what Australian insurance policies cover for burst pipe water damage, how to document your claim, and how to maximise your settlement. Includes steps for sudden vs gradual leak disputes.',
  keywords: [
    'burst pipe insurance claim Australia',
    'burst pipe water damage insurance',
    'does insurance cover burst pipes',
    'burst pipe home insurance Australia',
    'leaking pipe insurance claim',
    'sudden water damage insurance',
    'gradual damage insurance denial',
    'burst pipe what to do Australia',
    'water damage insurance payout',
    'burst pipe restoration claim',
  ],
  alternates: {
    canonical: 'https://disasterrecovery.com.au/guides/insurance/burst-pipe-insurance-claim',
  },
  openGraph: {
    title: 'Burst Pipe Insurance Claim Australia — What Is Covered & What to Do',
    description:
      'Step-by-step guide to lodging a burst pipe insurance claim in Australia. What is covered, how to document damage, and how to dispute a denial.',
    type: 'article',
  },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Does home insurance cover burst pipe water damage in Australia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Many Australian home and contents policies cover sudden and accidental water damage from burst pipes, including damage to flooring, walls, ceilings, and contents. The key distinction is "sudden" versus "gradual" damage. A slow leak that caused damage over weeks or months may be denied as gradual deterioration. Check your Product Disclosure Statement under "Defined Events" or "Water Damage" inclusions.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the difference between sudden and gradual water damage for insurance?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Sudden damage is an unexpected, single event — a pipe that bursts due to pressure, freezing, or a fitting failure. Gradual damage is water that has been seeping slowly over time, often showing signs of staining, mould, or rot that the homeowner should have noticed. If you believe the damage was sudden and the gradual leak characterisation is wrong, dispute it. Under the General Insurance Code of Practice you can ask for the information the insurer relied on in handling your claim.',
      },
    },
    {
      '@type': 'Question',
      name: 'What should I do first when a pipe bursts?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'First, shut off the main water supply valve immediately to stop ongoing water flow. Then photograph all damage thoroughly before moving anything or cleaning up. Next, contact an IICRC-certified water damage restoration contractor — the US Environmental Protection Agency advises drying water-damaged areas within 24–48 hours to prevent mould growth. Notify your insurer as soon as practicable. Do not attempt major repairs before lodging a claim and having the damage inspected.',
      },
    },
    {
      '@type': 'Question',
      name: 'Will insurance cover the cost of the plumber to fix the burst pipe?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Many policies cover the resulting water damage but not the cost of repairing the pipe itself. Check your PDS carefully. A restoration contractor handles the water damage; you will need a separate licensed plumber for the pipe repair.',
      },
    },
    {
      '@type': 'Question',
      name: 'My insurer says the pipe damage was gradual — how do I dispute this?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: "Request a full written explanation of the insurer's decision including the specific evidence (e.g., assessor report, photographs, moisture readings) used to classify the damage as gradual. If the damage was genuinely sudden, your licensed plumber's report and your restoration contractor's moisture records may contradict the insurer's assessment. Make a complaint to your insurer in writing; under the General Insurance Code of Practice it must decide your complaint within 30 calendar days. If the complaint is not resolved in that time, you can take it to the Australian Financial Complaints Authority (AFCA), whose decisions are binding on the insurer in the way set out in AFCA's rules.",
      },
    },
    {
      '@type': 'Question',
      name: 'How do I maximise a burst pipe insurance payout?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Document all damage thoroughly before any cleanup. Use an IICRC-certified restoration contractor and keep their drying records and moisture readings. Create a detailed contents inventory with photographs, purchase receipts, and replacement cost quotes. Do not accept a settlement before the full scope of structural damage is confirmed by drying logs and moisture readings — hidden damage inside walls can show up later. If offered a cash settlement, check whether your policy offers repairs instead, and ask your insurer to explain both options.',
      },
    },
  ],
};

export default function BurstPipeInsuranceClaimPage() {
  return (
    <>
      <AgGuidePageTemplate
        category="Insurance"
        title="Burst Pipe Insurance Claim — What Is Covered & What to Do"
        subtitle="Understand what Australian home insurance covers for burst pipe water damage, how to document your claim, and how to dispute a gradual leak denial."
        gradient="linear-gradient(135deg, #1E3A5F 0%, #0EA5E9 100%)"
        icon={<PipetteIcon className="h-10 w-10" />}
        lastReviewed="2026-04-10"
        author={INSURANCE_GUIDE_AUTHOR}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Guides', href: '/guides' },
          { label: 'Insurance Claims', href: '/guides/insurance' },
          { label: 'Burst Pipe Insurance Claim' },
        ]}
        sections={[
          {
            heading: 'Is Burst Pipe Damage Covered by Australian Home Insurance?',
            body: (
              <div className="space-y-4 text-gray-300">
                <p>
                  Many Australian home and contents policies cover water damage caused by a burst
                  pipe as a "defined event" under the policy. Cover can include damage to flooring,
                  walls, ceilings, built-in cabinetry, and contents.
                </p>
                <p>
                  The critical distinction insurers draw is between{' '}
                  <strong className="text-white">sudden and accidental</strong> damage versus{' '}
                  <strong className="text-white">gradual deterioration</strong>. A pipe that fails
                  without warning is sudden. A pipe that has been slowly seeping behind a wall for
                  months — causing damage that built up gradually — may be denied as gradual damage
                  or poor maintenance.
                </p>
                <div
                  style={{
                    background: 'rgba(14,165,233,0.1)',
                    border: '1px solid rgba(14,165,233,0.25)',
                    borderRadius: '0.5rem',
                    padding: '1rem',
                  }}
                >
                  <strong className="text-white block mb-2">
                    What a policy may cover (check your PDS):
                  </strong>
                  <ul className="text-sm space-y-1 list-disc list-inside text-gray-300">
                    <li>Water damage to flooring (carpet, timber, tiles)</li>
                    <li>Water damage to walls and ceilings (plasterboard, plaster, paint)</li>
                    <li>Damaged or destroyed contents</li>
                    <li>Mould remediation resulting from the burst pipe event</li>
                    <li>Emergency make-safe including water extraction and drying</li>
                    <li>Temporary accommodation if the property is uninhabitable</li>
                  </ul>
                  <strong className="text-white block mt-3 mb-2">What is often excluded:</strong>
                  <ul className="text-sm space-y-1 list-disc list-inside text-gray-300">
                    <li>The cost of repairing or replacing the burst pipe itself</li>
                    <li>Gradual or slow leaks that built up over time</li>
                    <li>Damage resulting from lack of maintenance</li>
                  </ul>
                </div>
              </div>
            ),
          },
          {
            heading: 'What to Do When a Pipe Bursts',
            body: (
              <ol className="space-y-3">
                {[
                  {
                    n: '1',
                    title: 'Shut off the main water supply immediately',
                    body: 'Locate the main water shut-off valve (usually in the meter box, under the sink, or near the hot water system) and close it. This stops ongoing water flow and limits the spread of damage.',
                  },
                  {
                    n: '2',
                    title: 'Document all damage before touching anything',
                    body: 'Photograph every affected area — walls, floors, ceilings, contents — before you mop up, move furniture, or begin any cleanup. This photographic record is essential for your insurance claim and cannot be recreated.',
                  },
                  {
                    n: '3',
                    title: 'Lodge an emergency claim with a certified contractor',
                    body: 'Contact an IICRC-certified water damage restoration contractor as soon as possible. The US Environmental Protection Agency advises drying water-damaged areas within 24–48 hours to prevent mould growth. Ask your insurer whether emergency work needs their approval first, and do not delay that call.',
                  },
                  {
                    n: '4',
                    title: 'Notify your insurer as soon as practicable',
                    body: "Call your insurer's claims line. Tell them you need emergency make-safe to prevent escalating damage. Provide photographs of the undisturbed damage state.",
                  },
                  {
                    n: '5',
                    title: 'Get the plumber to inspect and document the failure point',
                    body: "Your licensed plumber's written report identifying the cause of the pipe failure (age of pipe, pressure failure, corrosion, physical damage) is valuable evidence if the insurer attempts to classify the damage as gradual.",
                  },
                ].map((step) => (
                  <li
                    key={step.n}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      padding: '1rem',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      borderRadius: '0.5rem',
                      listStyle: 'none',
                    }}
                  >
                    <span
                      style={{
                        flexShrink: 0,
                        width: '2rem',
                        height: '2rem',
                        borderRadius: '50%',
                        background: '#0369A1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: '#fff',
                        fontSize: '0.85rem',
                      }}
                    >
                      {step.n}
                    </span>
                    <div>
                      <strong style={{ color: '#fff', display: 'block', marginBottom: '0.25rem' }}>
                        {step.title}
                      </strong>
                      <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>{step.body}</span>
                    </div>
                  </li>
                ))}
              </ol>
            ),
          },
          {
            heading: '"Gradual Damage" Denials — How to Fight Back',
            body: (
              <div className="space-y-4 text-gray-300">
                <p>
                  Insurers may deny water damage claims as "gradual damage". If your insurer asserts
                  the damage was gradual rather than sudden, you can dispute this.
                </p>
                <p>
                  <strong className="text-white">Request the evidence in writing.</strong> Ask for
                  the specific assessor report, photographs, moisture readings, or engineering
                  opinion the insurer relied on to reach the gradual damage conclusion. Under the
                  General Insurance Code of Practice, your insurer must give you access to the
                  information it relied on in handling your claim, free of charge, generally within
                  30 calendar days.
                </p>
                <p>Counter-evidence that helps your case:</p>
                <ul className="text-sm space-y-2 list-disc list-inside text-gray-400">
                  <li>
                    Licensed plumber&apos;s report identifying a specific failure point (e.g.,
                    failed O-ring, corrosion fracture, joint failure).
                  </li>
                  <li>
                    Your restoration contractor&apos;s moisture readings showing a pattern
                    consistent with a sudden event rather than slow saturation.
                  </li>
                  <li>
                    Property inspection records, recent renovation photographs, or maintenance
                    records showing no prior evidence of a leak.
                  </li>
                  <li>
                    Water bill records — a gradual leak significant enough to cause building damage
                    would typically show elevated water consumption over time.
                  </li>
                </ul>
                <p>
                  If your complaint to the insurer is not resolved within 30 calendar days, you can
                  take it to the Australian Financial Complaints Authority (AFCA).
                </p>
              </div>
            ),
          },
          {
            heading: 'Maximising Your Burst Pipe Payout',
            body: (
              <div className="space-y-3 text-gray-300">
                <p>
                  The settlement offered by your insurer may not reflect the true cost of
                  restoration. To maximise your claim outcome:
                </p>
                <ul className="space-y-2 text-sm list-disc list-inside text-gray-400">
                  <li>
                    Do not accept a cash settlement before the full scope of structural damage is
                    confirmed. Hidden moisture inside walls, under flooring, and in insulation often
                    becomes visible only after drying is complete.
                  </li>
                  <li>
                    Ask your IICRC-certified contractor for drying records and moisture readings to
                    support your scope of works.
                  </li>
                  <li>
                    Document all contents losses with photographs, purchase receipts, serial
                    numbers, and replacement cost quotes — not just the original purchase price.
                  </li>
                  <li>
                    Understand depreciation — policies may apply depreciation to older contents. Ask
                    whether your policy covers replacement cost or indemnity (depreciated) value.
                  </li>
                  <li>
                    You have the right to seek a second opinion on the scope of damage if you
                    disagree with the insurer&apos;s assessor.
                  </li>
                </ul>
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
            title: 'Document Water Damage for Insurance',
            href: '/guides/insurance/document-water-damage-insurance',
            description:
              'Step-by-step guide to photographing and documenting water damage for your claim.',
          },
          {
            title: 'Should I Take a Payout?',
            href: '/guides/insurance/should-i-take-a-payout',
            description:
              'Cash settlement vs managed repairs — which option is better for your situation?',
          },
          {
            title: 'Insurance Depreciation on Water Damage',
            href: '/guides/insurance/insurance-depreciation-water-damage',
            description:
              'How depreciation affects your payout and strategies to maximise your settlement.',
          },
          {
            title: 'When Your Insurer Delays Your Claim',
            href: '/guides/insurance/insurer-delays-your-claim',
            description: 'GICP timeframes and how to escalate delays to AFCA.',
          },
          {
            title: 'Emergency Water Extraction',
            href: '/services/emergency-water-extraction',
            description: 'Lodge an emergency claim for immediate professional water extraction.',
          },
        ]}
        cta={{ text: 'Start Your Claim', href: '/claim' }}
      />
    </>
  );
}
