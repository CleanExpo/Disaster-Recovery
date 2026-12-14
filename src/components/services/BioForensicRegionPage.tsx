import Link from 'next/link';
import Script from 'next/script';
import { AlertTriangle } from 'lucide-react';
import { AgContentPageTemplate } from '@/components/antigravity';
import { getRelatedPages } from '@/lib/internal-links';
import { SCENE_CONTENT } from '@/lib/bio-forensic/scene-content';
import { getRegion, visibleAreaNames, type BioRegion } from '@/lib/bio-forensic/regions';
import BioForensicPriceCalculator from './BioForensicPriceCalculator';

const SITE = 'https://disasterrecovery.com.au';
const VAQ_URL =
  'https://www.qld.gov.au/justice/victims-of-crime/financial-assistance-for-victims/request-other-expenses';

/** Service schema. areaServed is built from the same list that is printed on the page. */
export function buildRegionServiceSchema(region: BioRegion) {
  const [council, ...places] = visibleAreaNames(region);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `Bio-forensic and trauma cleaning in ${region.name}`,
    serviceType: 'Biohazard and bio-forensic cleaning',
    description: region.description,
    url: `${SITE}/services/biohazard-cleaning/${region.slug}`,
    provider: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Disaster Recovery' },
    areaServed: [
      { '@type': 'AdministrativeArea', name: council },
      ...places.map((name) => ({ '@type': 'Place', name })),
    ],
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: `${SITE}/claim`,
      servicePhone: { '@type': 'ContactPoint', telephone: '1300 309 361' },
    },
  };
}

export default function BioForensicRegionPage({ slug }: { slug: BioRegion['slug'] }) {
  const region = getRegion(slug);
  const schema = buildRegionServiceSchema(region);

  return (
    <>
      <Script
        id={`bio-forensic-${region.slug}-service`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <AgContentPageTemplate
        hero={{
          gradient: 'linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)',
          icon: <AlertTriangle className="h-12 w-12" />,
          title: `Bio-Forensic Cleaning in ${region.name}`,
          subtitle: region.heroSubtitle,
        }}
        cta={{ text: 'Call 1300 309 361', href: 'tel:1300309361' }}
        secondaryCta={{ text: 'Start a claim online', href: '/claim' }}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: 'Biohazard Cleaning', href: '/services/biohazard-cleaning' },
          { label: region.name },
        ]}
        sections={[
          {
            heading: `Bio-forensic cleaning in ${region.name}`,
            body: (
              <>
                {region.setting.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <p>
                  The work covers trauma scenes, crime scenes, unattended deaths and other biohazard
                  contamination. We treat every call with discretion and without judgement.
                </p>
              </>
            ),
          },
          {
            heading: 'Scene types we handle',
            background: 'light' as const,
            body: (
              <ul>
                {SCENE_CONTENT.map((scene) => (
                  <li key={scene.slug}>
                    <Link href={`/services/biohazard-cleaning/${scene.slug}`}>{scene.serviceName}</Link>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            heading: `Areas served in ${region.name}`,
            body: (
              <>
                <p>
                  We serve the {region.council} area and the suburbs and towns listed below. If your address
                  is not listed, call and ask.
                </p>
                {region.groups.map((group) => (
                  <p key={group.label}>
                    <strong>{group.label}:</strong> {group.places.join(', ')}
                  </p>
                ))}
              </>
            ),
          },
          {
            heading: 'Price indication',
            background: 'light' as const,
            body: <BioForensicPriceCalculator />,
          },
          {
            heading: 'Insurance and Queensland victim support',
            body: (
              <>
                <p>
                  Whether your policy pays for trauma or biohazard cleaning depends on the policy and on the
                  circumstances, so contact your insurer early and check your Product Disclosure Statement.
                  Records that support a claim include the scope of works, photographs and disposal manifests.
                </p>
                <p>
                  If the scene is the result of a violent crime in Queensland, Victim Assist Queensland lists
                  &quot;Damage to property (crime scene cleaning) expenses&quot; among the other recovery
                  expenses it can consider. It says you must demonstrate the expenses are necessary due to the
                  violence and will significantly help your recovery, and provide receipts or invoices. Check
                  eligibility on{' '}
                  <a href={VAQ_URL} rel="noopener noreferrer" target="_blank">
                    the Victim Assist Queensland page
                  </a>{' '}
                  before relying on it.
                </p>
                <p>
                  Police release the scene but do not clean it, so cleanup is arranged by the owner, next of kin
                  or estate, or through their insurer.
                </p>
              </>
            ),
          },
          {
            heading: `How to reach us in ${region.name}`,
            background: 'light' as const,
            body: (
              <>
                <p>{region.reach}</p>
                <p>
                  <a href="tel:1300309361">Call 1300 309 361</a> or <Link href="/claim">start a claim online</Link>.
                  In an emergency call 000 first. Standards and waste rules for this work are in{' '}
                  <Link href="/knowledge/biohazard-trauma-cleaning-standards">biohazard and trauma cleaning standards</Link>.
                </p>
              </>
            ),
          },
        ]}
        relatedPages={getRelatedPages('biohazard')}
      />
    </>
  );
}
