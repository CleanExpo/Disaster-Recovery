import { describe, expect, it } from 'vitest';
import {
  BIO_FORENSIC_PRICING,
  addGst,
  getPriceIndication,
  typicalPriceSentence,
  typicalRangeIncGst,
} from './bio-forensic-pricing';

describe('bio-forensic price indication', () => {
  it('adds 10% GST exactly', () => {
    expect(addGst(2500)).toBe(2750);
    expect(addGst(3500)).toBe(3850);
    expect(addGst(4500)).toBe(4950);
    expect(addGst(5500)).toBe(6050);
  });

  it('keeps every configured figure a multiple of 10 so GST stays in whole dollars', () => {
    const p = BIO_FORENSIC_PRICING;
    for (const n of [p.minimumExGst, p.oneArea.lowExGst, p.oneArea.highExGst, p.twoAreas.lowExGst, p.twoAreas.highExGst]) {
      expect(n % 10).toBe(0);
      expect(Number.isInteger(addGst(n))).toBe(true);
    }
  });

  it('shows the owner-approved GST-inclusive figures', () => {
    expect(getPriceIndication(1)).toEqual({ kind: 'range', lowIncGst: 3850, highIncGst: 4950, minimumIncGst: 2750 });
    expect(getPriceIndication(2)).toEqual({ kind: 'range', lowIncGst: 4950, highIncGst: 6050, minimumIncGst: 2750 });
  });

  it('gives no number for three or more areas', () => {
    expect(getPriceIndication(3)).toEqual({ kind: 'assessment' });
    expect(JSON.stringify(getPriceIndication(3))).not.toMatch(/\d/);
  });

  it('keeps the two bands inside the owner range of $3,850 to $6,050 inc GST', () => {
    expect(typicalRangeIncGst()).toEqual({ low: 3850, high: 6050 });
    expect(getPriceIndication(1)).toMatchObject({ highIncGst: 4950 });
  });

  it('builds the FAQ sentence from the same config', () => {
    expect(typicalPriceSentence()).toContain('$3,850 to $6,050 including GST');
    expect(typicalPriceSentence()).toContain('$2,750 including GST');
  });
});
