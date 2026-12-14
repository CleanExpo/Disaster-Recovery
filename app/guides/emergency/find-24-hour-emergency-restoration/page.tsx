import { Metadata } from 'next';
import { Siren } from 'lucide-react';
import Script from 'next/script';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';

export const metadata: Metadata = {
  title: '24 Hour Emergency Restoration Services Near You',
  description: 'Expert answers and solutions for "where to find 24 hour emergency restoration". IICRC certified professionals available 24/7 nationwide.',
  keywords: 'where to find 24 hour emergency restoration, disaster recovery, restoration services, Australia, IICRC certified',
  alternates: { canonical: 'https://disasterrecovery.com.au/guides/emergency/find-24-hour-emergency-restoration' },
};

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How do I find a genuine 24-hour emergency restoration service in Australia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Look for companies with IICRC-certified technicians, genuine after-hours crews (not just a voicemail), documented make-safe processes, and transparent pricing. Lodge a claim online at disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor will contact you.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why is it important to start water extraction within the first few hours?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Water damage escalates rapidly. In the first few hours, plasterboard absorbs moisture and carpet underlay saturates. Within 24 to 48 hours, mould can begin growing on damp organic materials. Every hour of delay increases restoration costs and extends drying timelines. Starting extraction and drying as soon as possible reduces total damage.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do I need to wait for my insurer before calling a restorer?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Most Australian insurance policies require you to take reasonable steps to mitigate further damage \u2014 this is your duty to mitigate. Delaying make-safe works while waiting for insurer approval can actually jeopardise your claim. Your IICRC-certified contractor bills you directly, not your insurer. Ask your contractor for a written scope of works and an itemised invoice to send to your insurer.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is there a call-out fee?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: CALLOUT_FEE_EXPLAINER,
      },
    },
    {
      '@type': 'Question',
      name: 'What areas does Disaster Recovery cover for emergency restoration?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Disaster Recovery connects you with IICRC-certified contractors for water damage, fire damage, storm damage, mould remediation, biohazard and more. Lodge a claim online at disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor will contact you. The contractor confirms timing for your area.',
      },
    },
  ],
};

export default function Find24HourEmergencyRestorationPage() {
  return (
    <>
      <Script
        id="find24hr-faq"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <AgGuidePageTemplate
      category="Emergency"
      title="24 Hour Emergency Restoration Services Near You"
      gradient="linear-gradient(135deg, #7F1D1D 0%, #DC2626 100%)"
      icon={<Siren className="h-10 w-10" />}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Guides', href: '/guides' },
        { label: 'Emergency', href: '/guides/emergency' },
        { label: '24 Hour Emergency Restoration Services Near You' },
      ]}
      sections={[
        {
          heading: 'Why After-Hours Response Matters After Water Damage',
          body: (
            <>
              <p>
                Water damage does not wait for business hours. When a pipe bursts at 11 pm on a
                Saturday night, the clock starts ticking immediately. Within the first hour,
                water wicks into plasterboard, carpet underlay saturates, and timber subfloors
                begin to swell. By hour six, bacterial contamination in Category 2 and 3 water
                begins multiplying. Within 24 to 48 hours, mould colonies can establish on damp
                organic materials — and once mould takes hold, your restoration costs can
                double or triple.
              </p>
              <p style={{ marginTop: '1rem' }}>
                This is why genuine 24-hour emergency restoration is not a luxury — it is a
                necessity. Every hour of delay between the incident and professional extraction
                increases the total scope of works, extends drying timelines, and raises the
                likelihood of secondary damage like mould, delamination, and structural
                compromise. A restorer who answers the phone at 2 am and has crews ready to
                deploy is fundamentally different from one who takes your message and calls back
                on Monday morning.
              </p>
            </>
          ),
        },
        {
          heading: 'Red Flags When Searching for Emergency Restorers',
          body: (
            <>
              <p>
                Not every company advertising after-hours emergency service actually delivers it.
                When you are searching online at midnight in a crisis, watch for these warning signs:
              </p>
              <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Bait pricing:</strong> Suspiciously low quoted rates that balloon once
                  the crew arrives. Any legitimate restorer will explain the pricing structure
                  before dispatching — not spring surprise charges on a distressed homeowner at
                  3 am.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>No certifications mentioned:</strong> If a company cannot tell you
                  whether their technicians hold IICRC certification (the international standard
                  for restoration professionals), that is a significant concern. Uncertified
                  operators may use incorrect drying methods that cause more damage.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Voicemail or answering service only:</strong> A genuine after-hours
                  service has real people answering calls or — in Disaster Recovery&apos;s case — an
                  online claim form, after which a qualified local IICRC-certified contractor will
                  contact you. If you get a
                  generic voicemail promising a callback &quot;during business hours,&quot; keep looking.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>No documented make-safe process:</strong> Professional restorers follow
                  a structured make-safe protocol with photos, moisture readings, and written
                  scope. Operators who rush in without documenting anything can leave you exposed
                  when your insurer asks for evidence of the initial damage.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Pressure to sign immediately:</strong> Legitimate contractors will
                  stabilise your property first, then provide a formal contract with clear terms
                  and conditions. Anyone pressuring you to sign a full restoration contract at
                  2 am before even assessing the damage should be treated with caution.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'What to Look for in a Genuine Emergency Restorer',
          body: (
            <>
              <p>
                When evaluating emergency restoration companies — whether you are pre-researching
                before an incident or searching urgently mid-crisis — these are the markers of a
                trustworthy operator:
              </p>
              <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>IICRC certification:</strong> The Institute of Inspection, Cleaning and
                  Restoration Certification sets the global standard. IICRC-certified technicians
                  are trained in water damage restoration (WRT), applied structural drying (ASD),
                  and fire and smoke restoration. This is not optional — it is the baseline for
                  professional work.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Genuine after-hours response:</strong> Ask directly: &quot;If I call at
                  midnight, will a crew be dispatched tonight or tomorrow?&quot; The answer tells you
                  everything. Genuine after-hours operators have on-call crews rostered specifically for
                  out-of-hours response.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Documented make-safe process:</strong> A professional make-safe includes
                  photographic evidence, moisture mapping, equipment placement records, and a
                  written assessment. This documentation is essential for your insurance claim and
                  protects both you and the contractor.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Transparent pricing structure:</strong> You should understand what you
                  will be paying before work begins. {CALLOUT_FEE_EXPLAINER}
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Australia-wide coverage:</strong> Disasters happen everywhere — from
                  inner-city apartments to regional properties. A network with national reach
                  ensures you are not left stranded because the nearest certified restorer is
                  three hours away.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: 'What to Expect When You Call for Emergency Restoration',
          body: (
            <>
              <p>
                Understanding the typical steps helps set realistic expectations and reduces
                anxiety during an already stressful event.
              </p>
              <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Claim submission:</strong> Lodge a claim online at
                  disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor
                  will contact you.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Contractor contact:</strong> Your contractor will contact you to confirm
                  arrival time and access details. The contractor confirms timing for your area.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Emergency make-safe:</strong> On arrival, the crew performs
                  water extraction, deploys drying equipment (air movers and dehumidifiers), takes
                  initial moisture readings, applies antimicrobial treatment if needed, and begins
                  comprehensive documentation.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Monitoring and assessment:</strong> The contractor returns
                  to check moisture levels, adjust equipment placement, and finalise the damage
                  assessment. After make-safe, they provide a formal contract with full terms and
                  conditions for the remaining restoration works.
                </li>
              </ul>
              <p style={{ marginTop: '1rem' }}>
                Your IICRC-certified contractor bills you directly, not your insurer. Ask your
                contractor for a written scope of works and an itemised invoice to send to your
                insurer. Payment plans are available through{' '}
                <a href="https://equippedcf.com.au" target="_blank" rel="noopener noreferrer">
                  Equipped Commercial Finance
                </a>{' '}
                to help manage costs while you await your insurance outcome.
              </p>
            </>
          ),
        },
        {
          heading: 'How the Disaster Recovery Network Operates',
          body: (
            <>
              <p>
                Disaster Recovery connects you with IICRC-certified restoration contractors.
                Here is how the system works:
              </p>
              <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Online claim platform:</strong> Lodge a claim online at
                  disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor
                  will contact you. Take photos and videos of the damage and keep them on your
                  phone. Your contractor will collect them when they contact you.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Contractor network:</strong> The network covers water, fire, storm,
                  mould, biohazard and other disaster types. The contractor confirms timing for
                  your area.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Who bills you:</strong> Your IICRC-certified contractor bills you
                  directly, not your insurer. Ask your contractor for a written scope of works and
                  an itemised invoice to send to your insurer.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Payment flexibility:</strong> Payment plans through{' '}
                  <a href="https://equippedcf.com.au" target="_blank" rel="noopener noreferrer">
                    Equipped Commercial Finance
                  </a>{' '}
                  are available for those who need to spread costs while awaiting insurance
                  reimbursement.
                </li>
                <li style={{ marginBottom: '0.5rem' }}>
                  <strong>Formal contract after make-safe:</strong> Once the emergency is stabilised,
                  your NRPG contractor provides a formal contract with clear terms and conditions
                  for the full restoration scope.
                </li>
              </ul>
            </>
          ),
        },
      ]}
      faqs={[
        {
          question: 'How do I find a genuine 24-hour emergency restoration service in Australia?',
          answer:
            'Look for companies with IICRC-certified technicians, genuine after-hours crews (not just a voicemail), documented make-safe processes, and transparent pricing. Lodge a claim online at disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor will contact you.',
        },
        {
          question: 'Why is it important to start water extraction within the first few hours?',
          answer:
            'Water damage escalates rapidly. In the first few hours, plasterboard absorbs moisture and carpet underlay saturates. Within 24 to 48 hours, mould can begin growing on damp organic materials. Every hour of delay increases restoration costs and extends drying timelines. Starting extraction and drying as soon as possible reduces total damage.',
        },
        {
          question: 'Do I need to wait for my insurer before calling a restorer?',
          answer:
            'No. Most Australian insurance policies require you to take reasonable steps to mitigate further damage — this is your duty to mitigate. Delaying make-safe works while waiting for insurer approval can actually jeopardise your claim. Your IICRC-certified contractor bills you directly, not your insurer. Ask your contractor for a written scope of works and an itemised invoice to send to your insurer.',
        },
        {
          question: 'Is there a call-out fee?',
          answer: CALLOUT_FEE_EXPLAINER,
        },
        {
          question: 'What areas does Disaster Recovery cover for emergency restoration?',
          answer:
            'Disaster Recovery connects you with IICRC-certified contractors for water damage, fire damage, storm damage, mould remediation, biohazard and more. Lodge a claim online at disasterrecovery.com.au/claim and a qualified local IICRC-certified contractor will contact you. The contractor confirms timing for your area.',
        },
      ]}
      relatedGuides={[
        {
          title: 'What to Do After Flood Damage',
          href: '/guides/emergency-guides/what-to-do-after-flood-damage',
          description: 'Step-by-step guide to protecting your property immediately after flooding.',
        },
        {
          title: 'Who to Call for Water Damage Emergency',
          href: '/guides/emergency-guides/who-to-call-water-damage-emergency',
          description: 'The recommended order for contacting emergency services, plumbers, and restorers.',
        },
        {
          title: 'How to Document Water Damage for Insurance',
          href: '/guides/insurance/document-water-damage-insurance',
          description: 'Ensure your insurance claim is supported with proper evidence from day one.',
        },
      ]}
      cta={{ text: 'Get Emergency Help', href: '/claim' }}
    />
    </>
  );
}
