/**
 * Bio-forensic cleaning price indication: the single source of truth.
 *
 * Owner figures (Phill, 07/12/2026), stated ex GST:
 *   minimum charge          $2,500
 *   1 to 2 areas, typical   $3,500 to $5,500
 * The consumer display is GST-inclusive (ACCC price display guidance), so every
 * figure shown on the site comes from the functions below. Never type a
 * bio-forensic price into page copy.
 *
 * The 1 area / 2 area split is a working assumption pending the owner's
 * confirmation: 1 area $3,500-$4,500, 2 areas $4,500-$5,500 (ex GST).
 */
export const GST_PERCENT = 10;

export const BIO_FORENSIC_PRICING = {
  minimumExGst: 2500,
  oneArea: { lowExGst: 3500, highExGst: 4500 },
  twoAreas: { lowExGst: 4500, highExGst: 5500 },
  /** From this many areas, no number is shown. */
  assessmentFromAreas: 3,
} as const;

/** Adds GST in whole dollars. Inputs are whole dollars in multiples of 10, so the result is exact. */
export function addGst(exGst: number): number {
  return Math.round(exGst * (100 + GST_PERCENT)) / 100;
}

export function formatAud(amount: number): string {
  return `$${amount.toLocaleString('en-AU')}`;
}

export type AreaChoice = 1 | 2 | 3;

export type PriceIndication =
  | { kind: 'range'; lowIncGst: number; highIncGst: number; minimumIncGst: number }
  | { kind: 'assessment'; minimumIncGst: number };

export function getPriceIndication(areas: AreaChoice): PriceIndication {
  const minimumIncGst = addGst(BIO_FORENSIC_PRICING.minimumExGst);
  if (areas >= BIO_FORENSIC_PRICING.assessmentFromAreas) {
    return { kind: 'assessment', minimumIncGst };
  }
  const band = areas === 1 ? BIO_FORENSIC_PRICING.oneArea : BIO_FORENSIC_PRICING.twoAreas;
  return {
    kind: 'range',
    lowIncGst: addGst(band.lowExGst),
    highIncGst: addGst(band.highExGst),
    minimumIncGst,
  };
}

/** Whole 1-to-2-area band, GST-inclusive, for prose that quotes the typical range. */
export function typicalRangeIncGst(): { low: number; high: number } {
  return {
    low: addGst(BIO_FORENSIC_PRICING.oneArea.lowExGst),
    high: addGst(BIO_FORENSIC_PRICING.twoAreas.highExGst),
  };
}

export const ASSESSMENT_MESSAGE = 'Call for an on-site assessment';
export const INDICATION_DISCLAIMER =
  'Price indication, not a quote. The final price is confirmed after an on-site assessment. Prices include GST.';

/** Ready-made sentence for FAQs and templates. */
export function typicalPriceSentence(): string {
  const { low, high } = typicalRangeIncGst();
  const min = addGst(BIO_FORENSIC_PRICING.minimumExGst);
  return `A bio-forensic clean of one or two areas is typically indicated at ${formatAud(low)} to ${formatAud(high)} including GST, with a minimum charge of ${formatAud(min)} including GST. Three or more areas are priced after an on-site assessment.`;
}
