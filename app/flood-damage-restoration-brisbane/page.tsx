import { Metadata } from 'next';
import Script from 'next/script';
import { Droplets } from 'lucide-react';
import { AgGuidePageTemplate } from '@/components/antigravity';
import { CALLOUT_FEE_EXPLAINER } from '@/lib/claims/callout-fee-notice';
import { NAP } from '@/lib/constants';

/**
 * DR-478: Flood Damage Restoration Brisbane
 *
 * Created: 9 April 2026. Separate from water-damage-restoration-brisbane:
 * this page is about water from the river, creeks and overland flow.
 * Rewritten 29 December 2026: insurance advice, unsourced timeframes and a
 * wrong date for Ex-TC Alfred removed; flood history and safety steps cited.
 * Extended 30 December 2026: who does the work, a keep-or-replace table,
 * Queensland repair rules and the insurance meaning of flood, each cited. The
 * local business schema was removed: Disaster Recovery is a contractor network,
 * not a business with premises in Brisbane.
 */

export const metadata: Metadata = {
  title: 'Flood Damage Restoration Brisbane',
  description:
    'Flood damage restoration in Brisbane: returning safely, what to throw out, how floodwater is cleaned up, and how to reach an IICRC-certified contractor.',
  keywords:
    'flood damage restoration brisbane, flood damage brisbane, brisbane river flooding damage, overland flow brisbane, category 3 water damage brisbane, alfred flood brisbane, flood cleanup brisbane',
  openGraph: {
    title: 'Flood Damage Restoration Brisbane',
    description:
      'Flood damage restoration in Brisbane: returning safely, what to throw out, how floodwater is cleaned up, and how to reach an IICRC-certified contractor.',
    images: [
      {
        url: `${NAP.url}/api/og?title=Flood+Damage+Restoration&city=Brisbane&service=flood-damage-restoration`,
        width: 1200,
        height: 630,
      },
    ],
    type: 'website',
  },
  alternates: {
    canonical: `${NAP.url}/flood-damage-restoration-brisbane`,
  },
};

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Flood Damage Restoration Brisbane',
  provider: {
    '@type': 'Organization',
    name: NAP.name,
    '@id': `${NAP.url}/#organization`,
  },
  areaServed: { '@type': 'City', name: 'Brisbane' },
  serviceType: 'Flood Damage Restoration',
  description:
    'Flood clean-up in Brisbane by independent IICRC-certified contractors: water and silt removal, decontamination, structural drying and repairs.',
};

// The page template renders these and builds the FAQ schema from them.
const faqs = [
  {
    question: 'Is floodwater always Category 3?',
    answer:
      'Category 3 is the IICRC S500 term for grossly contaminated water. River, creek and overland floodwater often carries sewage and chemicals, so it is commonly treated that way. Rain that gets in through a roof or window is not automatically Category 3. The contractor decides after inspecting the property.',
  },
  {
    question: 'Can I stay in my home during flood restoration?',
    answer:
      'It depends on how contaminated the water was, whether power and plumbing are safe, and which rooms are affected. Ask the contractor after the inspection. Ask your insurer whether your policy includes temporary accommodation.',
  },
  {
    question: 'How long does flood damage restoration take in Brisbane?',
    answer:
      'Clean-up, drying and repairs are separate stages, and each depends on the depth of the water, how long it sat and what the home is built from. After a widespread flood, trades and materials can also be in short supply. Ask for dates in the written scope of works.',
  },
  {
    question: 'Does insurance cover flood damage in Brisbane?',
    answer:
      'Cover depends on your policy. Flood and storm can be treated separately, so check your product disclosure statement or ask your insurer. Your IICRC-certified contractor bills you directly.',
  },
];

export default function FloodDamageRestorationBrisbanePage() {
  return (
    <>
      <Script
        id="fdbne-service"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <AgGuidePageTemplate
        category="Flood Damage"
        title="Flood Damage Restoration Brisbane"
        subtitle="Help after river, creek and overland flooding across Greater Brisbane. Lodge a claim online and an IICRC-certified contractor confirms timing for your area."
        gradient="linear-gradient(135deg, #0F2942 0%, #01579B 100%)"
        icon={<Droplets className="h-10 w-10" />}
        lastReviewed="2026-12-30"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Flood Damage', href: '/services/flood-damage-restoration' },
          { label: 'Brisbane' },
        ]}
        sections={[
          {
            heading: 'What flood damage restoration is, and who does it',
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
              </>
            ),
          },
          {
            heading: 'What to do first after a flood',
            body: (
              <>
                <ol className="list-decimal" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Wait until it is safe to return.</strong> Check that power and gas are
                    turned off before you go in.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Cover up.</strong> Wear long sleeves, long pants, gloves and rubber
                    boots, and keep cuts covered. Floodwater can carry sewage and chemicals.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Photograph every room</strong>, including the height the water reached,
                    before you move or throw out anything. Then call your insurer.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Start drying as soon as you can.</strong> Open doors and windows if the
                    weather allows.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Leave air conditioners off</strong> until a technician has checked any
                    unit that got wet.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Leave the power off.</strong> If water came inside, do not turn the
                    electricity back on until an electrician has inspected it.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Built before 1990? Leave damaged sheeting alone.</strong> Queensland
                    Health says most houses built before 1990 are likely to have asbestos in some
                    materials. Do not break it, and do not use a high-pressure washer on it. If it
                    is damaged or you are unsure, call a licensed asbestos removalist.
                  </li>
                </ol>
                <p style={{ marginTop: '1rem' }}>
                  Sources: Queensland Government,{' '}
                  <a
                    href="https://www.qld.gov.au/community/disasters-emergencies/disasters/rebuilding-cleaning/returning-home/return-to-buildings"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Returning to affected buildings
                  </a>
                  ,{' '}
                  <a
                    href="https://www.qld.gov.au/community/disasters-emergencies/disasters/phys-health-wellbeing/floodwater-contamination"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Floodwater contamination
                  </a>
                  ,{' '}
                  <a
                    href="https://www.qld.gov.au/emergency/dealing-disasters/disaster-types/flood/flood-health-and-safety/mould-after-a-flood"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Mould after a flood
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://www.qld.gov.au/emergency/dealing-disasters/disaster-types/flood/flood-prepare/flood-insurance"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Flood insurance
                  </a>
                  ; Queensland Health,{' '}
                  <a
                    href="https://www.health.qld.gov.au/public-health/disaster/public-health-advice/asbestos"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Asbestos after a disaster
                  </a>
                  .
                </p>
              </>
            ),
          },
          {
            heading: 'What can stay and what usually goes',
            body: (
              <>
                {/* The phone stylesheet stops table text wrapping, which hid the advice column. */}
                <table>
                  <thead style={{ whiteSpace: 'normal' }}>
                    <tr>
                      <th scope="col" style={{ width: '40%' }}>
                        Item
                      </th>
                      <th scope="col">After floodwater</th>
                    </tr>
                  </thead>
                  <tbody style={{ whiteSpace: 'normal' }}>
                    <tr>
                      <th scope="row">Food that touched floodwater</th>
                      <td>Throw it out.</td>
                    </tr>
                    <tr>
                      <th scope="row">Mattresses, carpet, leather and ceiling insulation</th>
                      <td>
                        Expect to throw them out if floodwater soaked them, even on the first day.
                        Government advice is that absorbent items that cannot be cleaned easily must
                        go once they have been wet for more than two days.
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">
                        Kitchen items made of wood, plastic or rubber, and anything cracked
                      </th>
                      <td>Throw them out if floodwater touched them.</td>
                    </tr>
                    <tr>
                      <th scope="row">Linen and soft toys</th>
                      <td>Wash them. If in doubt, ask a professional cleaner or throw them out.</td>
                    </tr>
                    <tr>
                      <th scope="row">Glassware and other hard items that do not absorb water</th>
                      <td>
                        Wash in hot water with a bleach solution or a good disinfectant, then air
                        dry. Do not mix cleaning products.
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Fridges and televisions</th>
                      <td>Have a licensed electrician inspect them.</td>
                    </tr>
                    <tr>
                      <th scope="row">Kettles and other small electrical items</th>
                      <td>Dispose of them.</td>
                    </tr>
                    <tr>
                      <th scope="row">Timber wall frames</th>
                      <td>They must be dry before new plasterboard goes on.</td>
                    </tr>
                    <tr>
                      <th scope="row">Wet plasterboard</th>
                      <td>
                        Usually removed if contaminated water soaked it. Your contractor decides
                        after inspecting.
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p style={{ marginTop: '1rem' }}>
                  Photograph and list each item, and speak to your insurer before you throw it out.
                  If something is an immediate health hazard, such as spoiled food, photograph it
                  and dispose of it straight away.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  Sources: Queensland Government,{' '}
                  <a
                    href="https://www.qld.gov.au/community/disasters-emergencies/disasters/phys-health-wellbeing/mould"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Mould
                  </a>
                  ,{' '}
                  <a
                    href="https://www.qld.gov.au/community/disasters-emergencies/disasters/rebuilding-cleaning/returning-home/return-to-buildings"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Returning to affected buildings
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://www.qld.gov.au/emergency/dealing-disasters/disaster-types/flood/flood-prepare/flood-insurance"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Flood insurance
                  </a>
                  ; Queensland Building and Construction Commission,{' '}
                  <a
                    href="https://www.qbcc.qld.gov.au/home-owner-hub/storms-natural-disasters/recover-natural-disasters"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Recover from natural disasters
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://www.qbcc.qld.gov.au/news/dont-risk-further-damage-unlicensed-building-work"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Do not risk further damage by unlicensed building work
                  </a>
                  .
                </p>
              </>
            ),
          },
          {
            heading: 'How flood damage restoration works',
            body: (
              <>
                <ol className="list-decimal" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Inspection.</strong> The contractor checks how contaminated the water
                    was, how high it reached and what it soaked into.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Water and silt removal.</strong> Standing water is pumped out and mud is
                    cleared, including from under the house.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Removal of ruined materials.</strong> Contaminated carpet, insulation
                    and plasterboard are taken out so the frame can be cleaned.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Cleaning and disinfecting.</strong> Frames, slabs and hard surfaces are
                    cleaned before drying starts.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Drying.</strong> Air movers and dehumidifiers run while moisture is
                    measured in floors and walls.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Repairs.</strong> New linings, floors and cabinets are quoted separately
                    and wait until readings show the structure is dry.
                  </li>
                </ol>
                <p style={{ marginTop: '1rem' }}>
                  Sealing walls or floors that are still wet can trap moisture and lead to mould.
                  Ask to see the readings before repairs begin.
                </p>
              </>
            ),
          },
          {
            heading: 'What to ask for at each stage',
            body: (
              <>
                <ul className="list-disc" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>After the inspection:</strong> the water category, the reason for it,
                    and a written scope of works.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>When materials come out:</strong> photos and a list of everything
                    removed.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>While it dries:</strong> the moisture readings, with dates.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>Before repairs:</strong> the final readings that show it is dry.
                  </li>
                </ul>
              </>
            ),
          },
          {
            heading: 'Queensland rules for flood repairs',
            body: (
              <>
                <ul className="list-disc" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Building work over $3,300 needs a QBCC-licensed contractor and a written
                    contract.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Electrical and plumbing work needs a licensed person at any price.
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    Talk to your insurer before repairs start.
                  </li>
                </ul>
                <p style={{ marginTop: '1rem' }}>
                  Source: Queensland Building and Construction Commission,{' '}
                  <a
                    href="https://www.qbcc.qld.gov.au/news/dont-risk-further-damage-unlicensed-building-work"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Do not risk further damage by unlicensed building work
                  </a>
                  .
                </p>
              </>
            ),
          },
          {
            heading: 'What insurers mean by “flood”',
            body: (
              <>
                <p>
                  Home policies use a standard definition. It covers normally dry land being covered
                  by water that has escaped or been released from a lake, river, creek or other
                  natural watercourse, or from a reservoir, canal or dam. Storm and rainwater cover
                  may be separate, so ask your insurer which applies to you.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  Source: Queensland Government,{' '}
                  <a
                    href="https://www.qld.gov.au/emergency/dealing-disasters/disaster-types/flood/flood-prepare/flood-insurance"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Flood insurance
                  </a>
                  .
                </p>
              </>
            ),
          },
          {
            heading: 'What Category 3 water means',
            body: (
              <>
                <p>
                  Category 3 is the term the IICRC S500 water damage standard uses for grossly
                  contaminated water. It matters because porous materials soaked by it usually have
                  to be removed instead of dried.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  Not all storm water is Category 3. The IICRC said in{' '}
                  <a
                    href="https://iicrc.org/wp-content/uploads/2026/04/Weather-Related-Position-Statement_2026.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    a 2026 position statement
                  </a>{' '}
                  that wind-driven rain and other weather-related water is not automatically in that
                  category. The contractor should inspect first and explain the reason for the
                  category they choose.
                </p>
              </>
            ),
          },
          {
            heading: 'River, creek, overland flow and storm tide flooding',
            body: (
              <>
                <p>
                  Brisbane City Council lists four types of flooding: river, creek, overland flow
                  and storm tide. You can search your address on its Flood Awareness Map and
                  download a FloodWise Property Report. Start at{' '}
                  <a
                    href="https://www.brisbane.qld.gov.au/community-support-and-safety/natural-disasters-and-emergencies/flooding-in-brisbane/understanding-flooding-in-brisbane"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Understanding flooding in Brisbane
                  </a>
                  .
                </p>
                <p style={{ marginTop: '1rem' }}>
                  The Bureau of Meteorology records these peaks at the Brisbane City gauge:
                </p>
                <ul className="list-disc" style={{ paddingLeft: '1.5rem' }}>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>January 1974:</strong> 5.45 metres
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>January 2011:</strong> 4.46 metres
                  </li>
                  <li style={{ marginBottom: '0.5rem' }}>
                    <strong>February 2022:</strong> 3.85 metres
                  </li>
                </ul>
                <p style={{ marginTop: '1rem' }}>
                  Source:{' '}
                  <a
                    href="https://www.bom.gov.au/qld/flood/brochures/brisbane_lower/brisbane_lower.shtml"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Bureau of Meteorology, flood warning system for the lower Brisbane River
                  </a>
                  . Creek and overland flooding can affect homes that the river does not reach.
                </p>
              </>
            ),
          },
          {
            heading: 'What happens on the first visit',
            body: <p>{CALLOUT_FEE_EXPLAINER}</p>,
          },
          {
            heading: 'What affects the cost',
            body: (
              <>
                <p>
                  The main drivers are the depth of the water, how long it sat, how contaminated it
                  was, the size of the area, and how much has to be removed. The{' '}
                  <a href="/guides/cost-guides/how-much-flood-damage-restoration-cost">
                    flood damage restoration cost guide
                  </a>{' '}
                  explains each one.
                </p>
              </>
            ),
          },
          {
            heading: 'Lodging a claim from any Brisbane suburb',
            body: (
              <>
                <p>
                  The online claim form accepts property addresses from every Brisbane suburb,
                  including Rocklea, Oxley, Yeronga, Fairfield, Moorooka, Annerley, Graceville,
                  Milton, Rosalie, Paddington, Toowong, West End, South Brisbane, New Farm, Kedron,
                  Stafford and Lutwyche.
                </p>
                <p style={{ marginTop: '1rem' }}>
                  For the wider clean-up, read{' '}
                  <a href="/guides/flood-damage/what-to-do-after-a-flood-australia">
                    what to do after a flood in Australia
                  </a>
                  .
                </p>
              </>
            ),
          },
        ]}
        faqs={faqs}
        relatedGuides={[
          {
            title: 'Water Damage Restoration Brisbane',
            href: '/water-damage-restoration-brisbane',
            description: 'Leaks, burst pipes and storm water: first steps, drying and costs.',
          },
          {
            title: 'Storm Damage Restoration Brisbane',
            href: '/storm-damage-restoration-brisbane',
            description: 'Roof, window and wind damage after a Brisbane storm.',
          },
          {
            title: 'Ex-TC Alfred, March 2025',
            href: '/events/cyclone-alfred-queensland-2025',
            description:
              'Dates, recorded damage, closed payments and what to do about damage found later.',
          },
          {
            title: 'Mould Remediation Brisbane',
            href: '/mould-remediation-brisbane',
            description: 'What to do about mould after a flood or leak.',
          },
        ]}
        heroCta={{ text: 'Lodge a claim', href: '/claim' }}
        cta={{ text: 'Get Emergency Help Now', href: '/claim' }}
      />
    </>
  );
}
