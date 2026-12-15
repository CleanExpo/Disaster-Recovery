import { Metadata } from 'next';
import { PipetteIcon } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { INSURANCE_GUIDE_AUTHOR } from '@/lib/guide-authors';
import {
  CODE_COMPLAINTS,
  CODE_DENIAL,
  CODE_READ,
  GENERAL_INSURANCE_CODE_URL,
} from '@/lib/guide-insurance-code';
import { EPA_DRY_WITHIN } from '@/lib/guide-sources';

export const metadata: Metadata = {
  title: 'Burst Pipe Insurance Claim Australia — What Is Covered & What to Do',
  description:
    'What to check in your policy after a burst pipe, how to document your claim, and how to respond if your insurer says a leak was gradual.',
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
      'Step-by-step guide to a burst pipe insurance claim in Australia: what to check in your policy, how to document damage, and how to respond to a denial.',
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
        text: 'It depends on your policy. Check your Product Disclosure Statement for what it covers and excludes for water damage from a burst pipe, including how it treats damage from a slow leak, and ask your insurer to confirm.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the difference between sudden and gradual water damage for insurance?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Check how your PDS defines and treats these terms, if it uses them, and any exclusions for slow leaks or lack of maintenance. If your insurer says the damage was gradual and you disagree, ask for its reasons in writing and for the information it relied on. ${CODE_DENIAL}`,
      },
    },
    {
      '@type': 'Question',
      name: 'What should I do first when a pipe bursts?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Close the main water shut-off valve. Photograph the damage before moving anything or cleaning up. Request emergency water extraction and drying from an IICRC-certified restoration contractor. ${EPA_DRY_WITHIN} Notify your insurer as soon as practicable, and do not start major repairs until the damage has been inspected.`,
      },
    },
    {
      '@type': 'Question',
      name: 'Will insurance cover the cost of the plumber to fix the burst pipe?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Check your PDS for how it treats the cost of repairing the pipe itself, and ask whether a licensed plumber will carry out the repair.',
      },
    },
    {
      '@type': 'Question',
      name: 'My insurer says the pipe damage was gradual — how do I dispute this?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Ask your insurer for its reasons in writing and for the information it relied on. ${CODE_DENIAL} You can give your insurer your licensed plumber's report and your restoration contractor's moisture records. If you disagree with the outcome, make a complaint to your insurer in writing. ${CODE_COMPLAINTS} ${CODE_READ}`,
      },
    },
    {
      '@type': 'Question',
      name: 'How do I maximise a burst pipe insurance payout?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Photograph all damage before cleaning up. Keep your restoration contractor’s drying records and moisture readings. Make a contents inventory with photographs, purchase receipts and replacement cost quotes. If you are offered a cash settlement, ask whether repairs are available under your policy instead. If they are, ask your insurer to compare the two options.',
      },
    },
  ],
};

const headingStyle = {
  color: 'var(--ag-primary-blue)',
  display: 'block',
  marginBottom: '0.5rem',
} as const;

export default function BurstPipeInsuranceClaimPage() {
  return (
    <>
      <AgGuidePageTemplate
        category="Insurance"
        title="Burst Pipe Insurance Claim — What Is Covered & What to Do"
        subtitle="What to check in your policy after a burst pipe, how to document your claim, and how to respond if your insurer says a leak was gradual."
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
              <div className="space-y-4">
                <p>
                  Whether burst pipe damage is covered depends on your policy. Check your Product
                  Disclosure Statement (PDS) for what it covers and excludes, and ask your insurer
                  to confirm.
                </p>
                <div
                  style={{
                    background: 'rgba(14,165,233,0.1)',
                    border: '1px solid rgba(14,165,233,0.25)',
                    borderRadius: '0.5rem',
                    padding: '1rem',
                  }}
                >
                  <strong style={headingStyle}>Questions to check in your PDS:</strong>
                  <ul className="text-sm space-y-1 list-disc list-inside">
                    <li>Does it cover water damage to flooring, walls and ceilings?</li>
                    <li>Does it cover damaged contents?</li>
                    <li>Does it cover mould remediation after a burst pipe?</li>
                    <li>Does it cover emergency make-safe, water extraction and drying?</li>
                    <li>
                      Does it cover temporary accommodation if you cannot live in the property?
                    </li>
                    <li>Does it cover repairing or replacing the pipe itself?</li>
                    <li>
                      How does it treat damage from a slow leak, or from a lack of maintenance?
                    </li>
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
                    title: 'Shut off the water supply',
                    body: 'Close the main water shut-off valve. If you do not know where it is, ask your water provider or a licensed plumber.',
                  },
                  {
                    n: '2',
                    title: 'Photograph the damage before cleaning up',
                    body: 'Photograph every affected area — walls, floors, ceilings, contents — before you mop up, move furniture, or start cleaning up.',
                  },
                  {
                    n: '3',
                    title: 'Arrange emergency restoration',
                    body: `Request emergency water extraction and drying from an IICRC-certified restoration contractor as soon as possible. ${EPA_DRY_WITHIN} Ask your insurer whether emergency work needs their approval first, and do not delay that call.`,
                  },
                  {
                    n: '4',
                    title: 'Lodge your claim with your insurer',
                    body: "Call your insurer's claims line as soon as practicable to lodge your claim. Tell them you need emergency make-safe work, and send the photographs you took before cleaning up.",
                  },
                  {
                    n: '5',
                    title: 'Ask your plumber for a written report',
                    body: 'Ask your licensed plumber for a written report on the cause of the pipe failure. You can give it to your insurer if it says the damage was gradual.',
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
                      <strong style={{ ...headingStyle, marginBottom: '0.25rem' }}>
                        {step.title}
                      </strong>
                      <span style={{ color: 'var(--ag-text-muted)', fontSize: '0.875rem' }}>
                        {step.body}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            ),
          },
          {
            heading: '"Gradual Damage" Denials — How to Respond',
            body: (
              <div className="space-y-4">
                <p>
                  If your insurer says the damage was gradual rather than sudden, you can dispute
                  it.
                </p>
                <p>
                  <strong style={{ color: 'var(--ag-primary-blue)' }}>
                    Request the evidence in writing.
                  </strong>{' '}
                  Ask for any assessor report, photographs, moisture readings or engineering opinion
                  the insurer relied on. {CODE_DENIAL}
                </p>
                <p>Evidence you can give your insurer:</p>
                <ul className="text-sm space-y-2 list-disc list-inside">
                  <li>Your licensed plumber&apos;s report on the cause of the failure.</li>
                  <li>Your restoration contractor&apos;s moisture readings and drying records.</li>
                  <li>Inspection, renovation or maintenance records for the property.</li>
                  <li>Your water bills.</li>
                </ul>
                <p>
                  If you disagree with the outcome, make a complaint to your insurer in writing.{' '}
                  {CODE_COMPLAINTS}{' '}
                  <a href={GENERAL_INSURANCE_CODE_URL}>
                    Read the General Insurance Code of Practice
                  </a>
                  .
                </p>
              </div>
            ),
          },
          {
            heading: 'Maximising Your Burst Pipe Payout',
            body: (
              <div className="space-y-3">
                <p>Before you accept a settlement:</p>
                <ul className="space-y-2 text-sm list-disc list-inside">
                  <li>
                    Ask your restoration contractor for the drying records and moisture readings for
                    your claim.
                  </li>
                  <li>
                    Record contents losses with photographs, purchase receipts, serial numbers, and
                    replacement cost quotes.
                  </li>
                  <li>
                    Ask your insurer how it calculates a settlement and whether depreciation
                    applies.
                  </li>
                  <li>
                    If you are offered a cash settlement, ask whether repairs are available under
                    your policy instead. If they are, ask your insurer to compare the two options.
                  </li>
                  <li>
                    If you disagree with the insurer&apos;s assessor, ask your insurer whether it
                    will consider an independent report on the scope of damage, and what that report
                    would need to include.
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
            description: 'How to photograph and record water damage for your claim.',
          },
          {
            title: 'Should I Take a Payout?',
            href: '/guides/insurance/should-i-take-a-payout',
            description: 'Cash settlement or repairs: what to ask before you decide.',
          },
          {
            title: 'Insurance Depreciation on Water Damage',
            href: '/guides/insurance/insurance-depreciation-water-damage',
            description: 'What to ask about depreciation on a water damage claim.',
          },
          {
            title: 'When Your Insurer Delays Your Claim',
            href: '/guides/insurance/insurer-delays-your-claim',
            description: 'What to do if your insurer is slow to handle your claim.',
          },
          {
            title: 'Emergency Water Extraction',
            href: '/services/emergency-water-extraction',
            description: 'Request emergency water extraction from a restoration contractor.',
          },
        ]}
        cta={{ text: 'Start Your Claim', href: '/claim' }}
      />
    </>
  );
}
