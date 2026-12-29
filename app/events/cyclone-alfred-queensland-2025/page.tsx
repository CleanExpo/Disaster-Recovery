import type { Metadata } from 'next';
import { Wind } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';
import { NAP } from '@/lib/constants';
import {
  ALFRED_CLAIM_ANSWER,
  ALFRED_CLAIM_QUESTION,
  ALFRED_PAGE,
  ALFRED_SOURCES,
} from '@/lib/events/cyclone-alfred';

/**
 * Ex-Tropical Cyclone Alfred, March 2025.
 *
 * Rewritten 29 December 2026 as the only page about this event. Three older
 * pages gave the wrong year or place; their addresses now redirect here (see
 * next.config.mjs). Every date and figure is cited on the page.
 */

const title = 'Cyclone Alfred, March 2025: Dates, Damage and Recovery Help';
const description =
  'When and where Cyclone Alfred hit in March 2025, the recorded wind, rain and insured losses, which payments have closed, and what to do about damage found later.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: `${NAP.url}${ALFRED_PAGE}`, type: 'article' },
  alternates: { canonical: `${NAP.url}${ALFRED_PAGE}` },
};

const item = { marginBottom: '0.5rem' };
const gap = { marginTop: '1rem' };
const list = { paddingLeft: '1.5rem' };

function Source({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

// The page template renders these and builds the FAQ schema from them.
const faqs = [
  {
    question: 'When did Cyclone Alfred hit?',
    answer:
      'Alfred crossed Moreton Island at about 1 am on 8 March 2025 and reached the mainland at about 9 pm that day, Queensland time. It formed as a tropical low on 21 February 2025 and was named on 23 February.',
  },
  {
    question: 'Was Alfred still a tropical cyclone when it reached the mainland?',
    answer:
      'No. The Bureau of Meteorology downgraded it to a low at 4 am on 8 March 2025, then reclassified it as a sub-tropical cyclone before it reached the mainland that evening. That is why it is often called Ex-Tropical Cyclone Alfred.',
  },
  {
    question: 'Did Alfred affect Far North Queensland?',
    answer:
      'The Bureau of Meteorology describes the impact as south-east Queensland and north-east New South Wales. The tropical low that became Alfred first formed north-east of Cooktown, well before it moved south.',
  },
  { question: ALFRED_CLAIM_QUESTION, answer: ALFRED_CLAIM_ANSWER },
  { question: 'What happens on the first visit?', answer: CALLOUT_FEE_EXPLAINER },
];

export default function CycloneAlfredPage() {
  return (
    <AgGuidePageTemplate
      category="Past Event"
      title="Ex-Tropical Cyclone Alfred, March 2025"
      subtitle="What happened, what was recorded, which payments have closed, and what to do if you are still finding damage in South East Queensland or northern New South Wales."
      gradient="linear-gradient(135deg, #0C2340 0%, #1565C0 100%)"
      icon={<Wind className="h-10 w-10" />}
      lastReviewed="2026-12-29"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Events', href: '/events' },
        { label: 'Cyclone Alfred 2025' },
      ]}
      sections={[
        {
          heading: 'When and where Alfred hit',
          body: (
            <>
              <ul className="list-disc" style={list}>
                <li style={item}>
                  <strong>21 February 2025:</strong> a tropical low formed north-east of Cooktown.
                </li>
                <li style={item}>
                  <strong>23 February:</strong> it was named Tropical Cyclone Alfred.
                </li>
                <li style={item}>
                  <strong>28 February:</strong> it peaked at category 4, well off the coast.
                </li>
                <li style={item}>
                  <strong>8 March, about 1 am:</strong> it crossed Moreton Island. It was downgraded
                  to a low at 4 am.
                </li>
                <li style={item}>
                  <strong>8 March, about 9 pm:</strong> it moved from Bribie Island onto the
                  mainland, north of Brisbane.
                </li>
              </ul>
              <p style={gap}>
                The impact was in south-east Queensland and north-east New South Wales. Times are
                Queensland time. Source:{' '}
                <Source href={ALFRED_SOURCES.bom}>Bureau of Meteorology report on Alfred</Source>.
              </p>
            </>
          ),
        },
        {
          heading: 'Wind, rain and flooding',
          body: (
            <>
              <ul className="list-disc" style={list}>
                <li style={item}>
                  <strong>Wind gusts:</strong> 107 km/h at the Gold Coast Seaway, 109 km/h at Cape
                  Moreton, 104 km/h at Redcliffe and 93 km/h at Brisbane Airport.
                </li>
                <li style={item}>
                  <strong>Rain over seven days:</strong> 1,146 mm at Upper Springbrook, in the Gold
                  Coast hinterland.
                </li>
                <li style={item}>
                  <strong>Rain in one day:</strong> 275.2 mm in Brisbane, the highest daily total
                  since January 1974.
                </li>
                <li style={item}>
                  <strong>Major river flooding in Queensland:</strong> the Bremer, Logan and Albert
                  Rivers, and the Lockyer, Laidley and Warrill Creeks.
                </li>
                <li style={item}>
                  <strong>Major river flooding in New South Wales:</strong> the Richmond, Clarence
                  and Bellinger Rivers.
                </li>
                <li style={item}>
                  <strong>Power:</strong> more than 500,000 customers lost power across both states.
                </li>
              </ul>
              <p style={gap}>
                Source:{' '}
                <Source href={ALFRED_SOURCES.bom}>Bureau of Meteorology report on Alfred</Source>.
              </p>
            </>
          ),
        },
        {
          heading: 'Insurance claims and losses',
          body: (
            <>
              <p>
                The Insurance Council of Australia counted 132,000 claims and more than $1.5 billion
                in claims costs as at December 2025, across Queensland and northern New South Wales.
                Source:{' '}
                <Source href={ALFRED_SOURCES.insuranceCouncil}>
                  Insurance Council of Australia, 23 January 2026
                </Source>
                .
              </p>
              <p style={gap}>
                PERILS, which estimates losses for the insurance industry, put its final figure at
                $1.877 billion for property and motor hull insurance. It counts losses differently,
                so the two figures do not match. Source:{' '}
                <Source href={ALFRED_SOURCES.perils}>PERILS, 12 March 2026</Source>.
              </p>
            </>
          ),
        },
        {
          heading: 'Government payments',
          body: (
            <>
              <p>
                <strong>Australian Government payments have closed.</strong> In Queensland, claims
                for the Disaster Recovery Payment and the Disaster Recovery Allowance closed on 18
                September 2025. In New South Wales, the Payment closed on 12 September 2025 and the
                Allowance on 8 September 2025. Source: Disaster Assist,{' '}
                <Source href={ALFRED_SOURCES.disasterAssist}>Queensland</Source> and{' '}
                <Source href={ALFRED_SOURCES.disasterAssistNsw}>New South Wales</Source>.
              </p>
              <p style={gap}>
                <strong>Queensland Government grants:</strong> check the{' '}
                <Source href={ALFRED_SOURCES.qldGrants}>Tropical Cyclone Alfred grants page</Source>{' '}
                or call the Community Recovery Hotline on <a href="tel:1800173349">1800 173 349</a>{' '}
                to ask whether any help is still open.
              </p>
            </>
          ),
        },
        {
          heading: 'If you are still finding damage',
          body: (
            <>
              <ol className="list-decimal" style={list}>
                <li style={item}>
                  <strong>Look for signs of trapped moisture:</strong> a musty smell, mould, stained
                  ceilings, soft plasterboard or lifting floors.
                </li>
                <li style={item}>
                  <strong>Take dated photos</strong> before you move or repair anything, and find
                  any reports from 2025.
                </li>
                <li style={item}>
                  <strong>Call your insurer.</strong> Ask whether it will look at the damage and
                  what it needs from you.
                </li>
                <li style={item}>
                  <strong>Arrange an inspection.</strong> An IICRC-certified contractor can measure
                  moisture and record what they find. The contractor confirms timing for your area
                  and bills you directly.
                </li>
              </ol>
              <p style={gap}>
                If you have a complaint about an insurer, you can take it to the{' '}
                <Source href="https://www.afca.org.au/">
                  Australian Financial Complaints Authority
                </Source>
                . Disaster Recovery does not give insurance advice or run disputes.
              </p>
            </>
          ),
        },
      ]}
      faqs={faqs}
      relatedGuides={[
        {
          title: 'Flood Damage Restoration Brisbane',
          href: '/flood-damage-restoration-brisbane',
          description: 'Returning safely, what to throw out and how floodwater is cleaned up.',
        },
        {
          title: 'Storm Damage Restoration Gold Coast',
          href: '/storm-damage-restoration-gold-coast',
          description: 'Roof, window and wind damage on the Gold Coast.',
        },
        {
          title: 'Mould Remediation Sunshine Coast',
          href: '/mould-remediation-sunshine-coast',
          description: 'What to do about mould after a flood or leak.',
        },
        {
          title: 'Water Damage Restoration Ipswich',
          href: '/water-damage-restoration-ipswich',
          description: 'Water damage help across Ipswich.',
        },
      ]}
      cta={{ text: 'Lodge a claim', href: '/claim' }}
    />
  );
}
