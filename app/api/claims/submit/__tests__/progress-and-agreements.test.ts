/** A claim shows only the steps that have happened, and keeps what the customer agreed to. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

import { claimSubmitSchema } from '@/lib/validation/schemas';

const { findEnquiry, findLead } = vi.hoisted(() => ({ findEnquiry: vi.fn(), findLead: vi.fn() }));

vi.mock('@/lib/observability', () => ({
  requestLogger: () => ({ requestId: 'r', info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
  captureException: vi.fn(),
}));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
vi.mock('@/lib/compliance/events', () => ({
  logComplianceEvent: vi.fn(),
  hashIdentifier: () => 'h',
}));
vi.mock('@/lib/auth/require-session', () => ({
  getCallerIdentity: vi.fn().mockResolvedValue({ role: 'admin', userId: 'staff-1' }),
}));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    insuranceClaimAU: {
      findFirst: vi.fn().mockResolvedValue(null),
      findUnique: vi.fn().mockResolvedValue(null),
    },
    enquiry: { findFirst: findEnquiry, findUnique: findEnquiry },
    lead: { findFirst: findLead, findUnique: findLead },
  },
}));

const { GET } = await import('../route');

const stepsDone = async () => {
  const res = await GET(
    new NextRequest('http://localhost/api/claims/submit?id=cm0000000000000000000001'),
  );
  const body = await res.json();
  const { workflow } = body.claim ?? body;
  return Object.keys(workflow).filter((step) => workflow[step]);
};

beforeEach(() => {
  findEnquiry.mockReset().mockResolvedValue(null);
  findLead.mockReset().mockResolvedValue(null);
});

describe('claim progress', () => {
  it('an answered enquiry shows contact, and no contractor or appointment', async () => {
    findEnquiry.mockResolvedValue({
      id: 'cm0000000000000000000001',
      name: 'Sam',
      email: 'sam@example.test',
      phone: null,
      message: 'Burst pipe',
      source: 'public_claim_submit',
      responded: true,
      metadata: JSON.stringify({ payload: {} }),
      createdAt: new Date(),
    });
    expect(await stepsDone()).toEqual(['initialContactMade']);
  });

  it('an accepted job shows no contact or appointment', async () => {
    findLead.mockResolvedValue({
      id: 'cm0000000000000000000001',
      fullName: 'Sam',
      email: 'sam@example.test',
      phone: '',
      propertyAddress: '',
      suburb: '',
      state: 'QLD',
      postcode: '4000',
      damageType: 'water',
      damageDescription: '',
      urgencyLevel: 'urgent',
      status: 'ACCEPTED',
      createdAt: new Date(),
      assignedAt: new Date(),
      acceptedAt: new Date(),
    });
    expect(await stepsDone()).toEqual(['contractorAssigned', 'contractorAccepted']);
  });
});

it('keeps the four things the form makes a customer agree to', () => {
  const agreed = {
    privacyCollectionNotice: true,
    understandPlatformRole: true,
    acceptContractorCommunication: true,
    agreeToTerms: true,
  };
  const claim = claimSubmitSchema.parse({
    fullName: 'Sam',
    email: 'sam@example.test',
    propertyAddress: '12 Example Street',
    damageTypes: ['Water/Flood Damage'],
    damageDescription: 'Burst pipe',
    calloutFeeAcknowledged: true,
    ...agreed,
  });
  expect(claim).toMatchObject(agreed);
});
