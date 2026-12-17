/**
 * Regional data for the four bio-forensic pages under /services/biohazard-cleaning.
 * Suburb groupings come from the existing regional restoration pages in this repo;
 * council names were read from each council's own website on 07/12/2026.
 * Nothing here states response times, staff numbers, certifications, years or job counts.
 */
export interface AreaGroup {
  label: string;
  places: string[];
}

export interface BioRegion {
  slug: 'brisbane' | 'sunshine-coast' | 'toowoomba' | 'gold-coast';
  name: string;
  /** Official council name, as shown on the council's own website. */
  council: string;
  title: string;
  description: string;
  heroSubtitle: string;
  setting: string[];
  groups: AreaGroup[];
  reach: string;
}

export const BIO_REGIONS: BioRegion[] = [
  {
    slug: 'brisbane',
    name: 'Brisbane',
    council: 'Brisbane City Council',
    title: 'Bio-Forensic and Trauma Cleaning in Brisbane',
    description:
      'Trauma, crime scene, unattended death and biohazard cleaning across Brisbane City Council suburbs, with insurance and Victim Assist Queensland guidance.',
    heroSubtitle: 'Discreet trauma and biohazard cleaning across the Brisbane City Council area.',
    setting: [
      'Brisbane City Council covers the inner city, the river suburbs and the northern and southern growth corridors. Precincts such as South Brisbane, Fortitude Valley, West End and Toowong have dense apartment buildings, so a scene may be a unit inside a larger building rather than a standalone house.',
      'When the scene is in an apartment, tell us when you lodge the claim. Your property manager or body corporate may need to be told before work begins, and access is easier to arrange when we know early.',
    ],
    groups: [
      { label: 'Inner city and South Bank', places: ['Brisbane CBD', 'South Brisbane', 'Kangaroo Point', 'Fortitude Valley', 'Spring Hill', 'Newstead', 'Teneriffe', 'New Farm'] },
      { label: 'Inner north', places: ['Newmarket', 'Kelvin Grove', 'Herston', 'Red Hill', 'Paddington', 'Ashgrove', 'The Gap', 'Keperra', 'Mitchelton', 'Everton Park'] },
      { label: 'Inner south', places: ['West End', 'Highgate Hill', 'Greenslopes', 'Annerley', 'Yeronga', 'Moorooka', 'Rocklea', 'Salisbury', 'Coopers Plains'] },
      { label: 'Eastern suburbs', places: ['Bulimba', 'Hawthorne', 'Balmoral', 'Morningside', 'Norman Park', 'Camp Hill', 'Coorparoo', 'Seven Hills'] },
      { label: 'Western suburbs', places: ['Toowong', 'Auchenflower', 'Milton', 'Taringa', 'Indooroopilly', 'St Lucia', 'Graceville', 'Sherwood', 'Corinda', 'Oxley'] },
      { label: 'Northern corridor', places: ['Chermside', 'Aspley', 'Stafford', 'Kedron', 'Nundah', 'Northgate', 'Virginia', 'Zillmere', 'Fitzgibbon', 'Mango Hill'] },
      { label: 'Southern suburbs', places: ['Eight Mile Plains', 'Runcorn', 'Sunnybank', 'Calamvale', 'Algester', 'Parkinson', 'Robertson', 'Stretton', 'Drewvale'] },
    ],
    reach:
      'Call the intake line on 1300 309 361 or lodge a claim online and name the suburb. Brisbane work is arranged with the nearest qualified contractor for that suburb.',
  },
  {
    slug: 'sunshine-coast',
    name: 'Sunshine Coast',
    council: 'Sunshine Coast Regional Council',
    title: 'Bio-Forensic and Trauma Cleaning on the Sunshine Coast',
    description:
      'Trauma, crime scene, unattended death and biohazard cleaning from Noosa to Caloundra, with insurance and Victim Assist Queensland guidance.',
    heroSubtitle: 'Discreet trauma and biohazard cleaning from the Noosa corridor to Caloundra and the coastal south.',
    setting: [
      'Our Sunshine Coast service area runs from the Noosa corridor, through Maroochydore and Buderim, to the canal estates and coastal suburbs around Kawana Waters and Caloundra, and north to Coolum Beach.',
      'Name the suburb when you call or lodge a claim, so the job is matched with a contractor who services that part of the coast.',
    ],
    groups: [
      { label: 'Noosa corridor', places: ['Noosa Heads', 'Noosaville', 'Tewantin', 'Cooroy', 'Pomona', 'Peregian Beach', 'Sunshine Beach'] },
      { label: 'Maroochydore and Buderim', places: ['Maroochydore', 'Buderim', 'Mooloolaba', 'Alexandra Headland', 'Cotton Tree', 'Kuluin', 'Kunda Park'] },
      { label: 'Canal estates and coastal south', places: ['Kawana Waters', 'Bokarina', 'Wurtulla', 'Birtinya', 'Warana', 'Parrearra', 'Currimundi', 'Caloundra', 'Kings Beach', 'Pelican Waters'] },
      { label: 'Northern Sunshine Coast', places: ['Coolum Beach', 'Yaroomba', 'Point Arkwright', 'Marcus Beach', 'Castaways Beach', 'Doonan', 'Verrierdale'] },
    ],
    reach:
      'Call the intake line on 1300 309 361 or lodge a claim online and name the suburb. Sunshine Coast work is arranged with the nearest qualified contractor for that suburb.',
  },
  {
    slug: 'toowoomba',
    name: 'Toowoomba',
    council: 'Toowoomba Regional Council',
    title: 'Bio-Forensic and Trauma Cleaning in Toowoomba',
    description:
      'Trauma, crime scene, unattended death and biohazard cleaning in Toowoomba and the Darling Downs, with insurance and Victim Assist Queensland guidance.',
    heroSubtitle: 'Discreet trauma and biohazard cleaning in Toowoomba, the range and the wider Darling Downs.',
    setting: [
      'Our Toowoomba service area covers the inner suburbs, the range and the northern corridor towards Highfields, the eastern approaches around Gatton and Laidley, and Darling Downs towns including Dalby, Oakey, Pittsworth and Warwick.',
      'For addresses outside Toowoomba itself, give the town name and the full street address when you lodge the claim, so the contractor can plan the job before arriving.',
    ],
    groups: [
      { label: 'Inner Toowoomba', places: ['Toowoomba CBD', 'South Toowoomba', 'East Toowoomba', 'Newtown', 'Harristown', 'Glenvale'] },
      { label: 'Range and northern corridor', places: ['Highfields', 'Kingsthorpe', 'Kleinton', 'Yarraman'] },
      { label: 'Eastern approaches', places: ['Withcott', 'Gatton', 'Laidley'] },
      { label: 'Darling Downs', places: ['Dalby', 'Oakey', 'Pittsworth', 'Warwick'] },
    ],
    reach:
      'Call the intake line on 1300 309 361 or lodge a claim online and name the town or suburb. Toowoomba and Darling Downs work is arranged with the nearest qualified contractor for that address.',
  },
  {
    slug: 'gold-coast',
    name: 'Gold Coast',
    council: 'City of Gold Coast',
    title: 'Bio-Forensic and Trauma Cleaning on the Gold Coast',
    description:
      'Trauma, crime scene, unattended death and biohazard cleaning from Southport to Coolangatta, with insurance and Victim Assist Queensland guidance.',
    heroSubtitle: 'Discreet trauma and biohazard cleaning from the coastal strip to the northern suburbs and the southern hinterland.',
    setting: [
      'Our Gold Coast service area covers the City of Gold Coast: the northern suburbs around Helensvale and Coomera, the coastal strip through Southport, Surfers Paradise and Burleigh, the hinterland suburbs around Mudgeeraba and Robina, and the southern end at Coolangatta.',
      'If the scene is a unit in a larger building, tell us when you lodge the claim so access and building management can be arranged from the start.',
    ],
    groups: [
      { label: 'Coastal strip', places: ['Southport', 'Surfers Paradise', 'Broadbeach', 'Burleigh Heads', 'Miami', 'Mermaid Beach', 'Nobby Beach'] },
      { label: 'Northern Gold Coast', places: ['Helensvale', 'Coomera', 'Ormeau', 'Pimpama', 'Oxenford', 'Pacific Pines'] },
      { label: 'Southern hinterland', places: ['Mudgeeraba', 'Robina', 'Varsity Lakes', 'Reedy Creek', 'Worongary'] },
      { label: 'Southern end', places: ['Coolangatta', 'Bilinga', 'Tugun', 'Currumbin', 'Palm Beach'] },
    ],
    reach:
      'Call the intake line on 1300 309 361 or lodge a claim online and name the suburb. Gold Coast work is arranged with the nearest qualified contractor for that suburb.',
  },
];

export function getRegion(slug: BioRegion['slug']): BioRegion {
  const region = BIO_REGIONS.find((r) => r.slug === slug);
  if (!region) throw new Error(`Unknown bio-forensic region "${slug}"`);
  return region;
}

/** Names that appear in the visible area list, in order. Schema areaServed is built from this. */
export function visibleAreaNames(region: BioRegion): string[] {
  return [region.council, ...region.groups.flatMap((g) => g.places)];
}
