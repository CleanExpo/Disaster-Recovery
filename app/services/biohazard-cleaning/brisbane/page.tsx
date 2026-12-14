import type { Metadata } from 'next';
import BioForensicRegionPage from '@/components/services/BioForensicRegionPage';
import { getRegion } from '@/lib/bio-forensic/regions';

const region = getRegion('brisbane');

export const metadata: Metadata = {
  title: region.title,
  description: region.description,
  alternates: {
    canonical: 'https://disasterrecovery.com.au/services/biohazard-cleaning/brisbane',
  },
};

export default function Page() {
  return <BioForensicRegionPage slug="brisbane" />;
}
