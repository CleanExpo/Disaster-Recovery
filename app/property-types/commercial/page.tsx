import { Metadata } from 'next';
import { Building2 } from 'lucide-react';
import { AgContentPageTemplate } from '@/components/antigravity';
import { getPropertyTypeSections } from '@/lib/content-sections';
import { getRelatedPages } from '@/lib/internal-links';

export const metadata: Metadata = {
  title: 'Commercial Buildings Disaster Recovery',
  description: 'Specialised disaster recovery for commercial buildings. Offices, shops, warehouses. IICRC-certified. Lodge your claim online 24/7.',
  alternates: { canonical: 'https://disasterrecovery.com.au/property-types/commercial' },
};

export default function CommercialBuildingsPage() {
  return (
    <AgContentPageTemplate
      hero={{
        gradient: 'linear-gradient(135deg, #0F2942 0%, #1E3A5F 100%)',
        icon: <Building2 className="h-12 w-12" />,
        title: 'Commercial Buildings Disaster Recovery',
        subtitle: 'Offices, shops, warehouses',
      }}
      cta={{ text: 'Get Cost Estimate', href: '/tools/cost-estimator' }}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Property Types', href: '/property-types' },
        { label: 'Commercial Buildings Disaster Recovery' },
      ]}
      sections={getPropertyTypeSections({ propertyType: 'Commercial Properties', description: 'Business-focused disaster recovery minimising operational downtime.' })}
      relatedPages={getRelatedPages('commercial')}
    />
  );
}
