/**
 * Vitest Batch 3 — claim-intake invariants (audit goal C3).
 *
 * Characterisation tests for the EXISTING `claimSubmitSchema` shape.
 * Companion to `schemas.test.ts` — these focus on the audit's six
 * invariants (required fields, email shape, AU phone, ABN, damageType
 * enum) and `it.skip` anything that would need a source change.
 *
 * NOT LEGAL ADVICE — see CLAUDE.md compliance pointer.
 */

import { describe, it, expect } from 'vitest';
import { claimSubmitSchema } from '../schemas';

// Minimal valid payload — matches `app/claim/ClaimFormClient.tsx`.
const validClaim = {
  fullName: 'Joe Smith',
  email: 'joe@example.com',
  propertyAddress: '42 Smith St',
  damageTypes: ['Water/Flood Damage'],
  damageDescription: 'burst pipe in kitchen',
  calloutFeeAcknowledged: true as const,
};

describe('claimSubmitSchema — audit invariants', () => {
  it('rejects a payload missing required fields (postcode-class characterisation)', () => {
    // `postcode` is OPTIONAL in the current shape — the load-bearing
    // required fields are fullName/email/propertyAddress/damageTypes/
    // damageDescription. Drop one and confirm rejection.
    const { damageTypes: _drop, ...rest } = validClaim;
    const res = claimSubmitSchema.safeParse(rest);
    expect(res.success).toBe(false);
  });

  it('accepts a minimal valid claim (no optional fields)', () => {
    const res = claimSubmitSchema.safeParse(validClaim);
    expect(res.success).toBe(true);
  });

  it('rejects malformed emails (no @, no domain, trailing dot)', () => {
    for (const bad of ['no-at-sign', 'foo@', '@bar.com', 'foo@bar', 'foo@bar.']) {
      const res = claimSubmitSchema.safeParse({ ...validClaim, email: bad });
      expect(res.success, `expected reject for ${bad}`).toBe(false);
    }
  });

  // Every shape is covered in phone.test.ts; this proves a claim uses that rule.
  it('accepts numbers someone could ring back and refuses the rest', () => {
    for (const good of ['0412345678', '+61 412 345 678', '(07) 3333 4444', '021 123 4567']) {
      expect(claimSubmitSchema.safeParse({ ...validClaim, phone: good }).success, good).toBe(true);
    }
    for (const bad of ['123456', 'call me', '04123']) {
      expect(claimSubmitSchema.safeParse({ ...validClaim, phone: bad }).success, bad).toBe(false);
    }
  });

  it('keeps every answer the form asks for, and takes the ones left blank', () => {
    const answers = {
      preferredContact: 'phone',
      propertyType: 'house',
      damageDate: '2026-12-19',
      affectedAreas: '',
      hazards: ['Standing water'],
      hasInsurance: true,
      excessAmount: '750',
      assessorDetails: '',
      authorizePropertyAccess: true,
      authorizeInsuranceLiaison: false,
      authorizeWorkCommencement: false,
    };
    expect(claimSubmitSchema.parse({ ...validClaim, ...answers })).toMatchObject(answers);
  });

  // No contractor application Zod schema exists in
  // `src/lib/validation/schemas.ts`. Legacy `src/lib/validation.ts`
  // has an `ABN` regex pattern but that file currently has TS parse
  // errors (orphan dead code) and cannot be imported. Skip until the
  // contractor application schema is added to the canonical registry.
  it.skip('contractor application schema rejects an invalid ABN', () => {
    // Pending: add `contractorApplicationSchema` to schemas.ts with
    // `abn: z.string().regex(/^\d{11}$/)`.
  });

  // `damageTypes` is currently a free-form array of strings (max 100
  // chars per entry). The canonical 9-category enum (water, fire,
  // mould, storm, flood, biohazard, sewage, vehicle_impact, trauma —
  // per business-rules.md §4) is NOT enforced on the wire. Skip until
  // the schema is tightened to `z.enum([...])`.
  it.skip('damageTypes enum only accepts the canonical 9 categories', () => {
    // Pending: replace `z.array(z.string().max(100))` with
    // `z.array(z.enum(['water','fire','mould','storm','flood','biohazard','sewage','vehicle_impact','trauma']))`.
  });

  it.each(['-100', 'Infinity', '1e9', 'lots', '1.234'])('refuses the excess %s', (excessAmount) => {
    expect(claimSubmitSchema.safeParse({ ...validClaim, excessAmount }).success).toBe(false);
  });

  it.each(['', '0', '750', '1250.50'])('accepts the excess %j', (excessAmount) => {
    expect(claimSubmitSchema.safeParse({ ...validClaim, excessAmount }).success).toBe(true);
  });

  it('refuses a day that is not on the calendar, and accepts none', () => {
    const on = (damageDate: string) =>
      claimSubmitSchema.safeParse({ ...validClaim, damageDate }).success;
    expect([on('2027-02-30'), on('soon'), on('2026-12-20'), on('')]).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });
});
