import type { Metadata } from 'next';
import BioForensicRegionPage from '@/components/services/BioForensicRegionPage';
import { getRegion } from '@/lib/bio-forensic/regions';

const region = getRegion('gold-coast');

export const metadata: Metadata = {
  title: region.title,
  description: region.description,
  alternates: {
    canonical: 'https://disasterrecovery.com.au/services/biohazard-cleaning/gold-coast',
  },
};

export default function Page() {
  return <BioForensicRegionPage slug="gold-coast" />;
}
