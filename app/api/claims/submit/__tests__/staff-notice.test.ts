/** Someone at Disaster Recovery has to be told about a new claim, and a failed notice must never lose the claim. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { sendEmail, logError, save } = vi.hoisted(() => ({
  sendEmail: vi.fn(),
  logError: vi.fn(),
  save: vi.fn(),
}));

vi.mock('@/lib/observability', () => ({
  requestLogger: () => ({ requestId: 'r', info: vi.fn(), warn: vi.fn(), error: logError }),
  captureException: vi.fn(),
}));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
vi.mock('@/lib/compliance/events', () => ({
  logComplianceEvent: vi.fn(),
  hashIdentifier: () => 'hash',
}));
vi.mock('@/lib/claims/enquiry-fallback', () => ({
  writeEnquiryFromClaimBody: save,
}));
vi.mock('@/lib/auth/require-session', () => ({
  getCallerIdentity: vi.fn().mockResolvedValue({ role: 'anonymous' }),
}));
vi.mock('@/lib/notifications', () => ({ dispatchClaimStatusNotification: vi.fn() }));
vi.mock('@/lib/email', async (original) => ({
  ...(await original<typeof import('@/lib/email')>()),
  sendEmail,
}));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    insuranceClaimAU: { create: vi.fn().mockRejectedValue(new Error('no such booking')) },
    enquiry: { findUnique: vi.fn().mockResolvedValue(null), update: vi.fn() },
  },
}));

const { POST } = await import('../route');

const lodge = (change: Record<string, unknown> = {}) =>
  POST(
    new NextRequest('http://localhost/api/claims/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fullName: "Sam O'Brien",
        email: 'sam@example.test',
        phone: '0400 123 456',
        propertyAddress: '12 Example Street',
        suburb: 'Paddington',
        state: 'QLD',
        postcode: '4064',
        damageTypes: ['Water/Flood Damage'],
        damageDescription: 'Burst pipe',
        urgencyLevel: 'urgent',
        calloutFeeAcknowledged: true,
        ...change,
      }),
    }),
  );

beforeEach(() => {
  sendEmail.mockReset().mockResolvedValue(true);
  logError.mockReset();
  save.mockReset().mockResolvedValue({ enquiryId: 'enq-1', writtenAt: '2026-12-21T00:00:00Z' });
});
afterEach(() => vi.unstubAllEnvs());

describe('notice of a new claim', () => {
  it('tells staff which claim, without the customer’s personal details', async () => {
    vi.stubEnv('CLAIM_NOTIFICATION_EMAIL', 'claims-desk@example.test');
    expect((await lodge()).status).toBe(201);
    const [, notice] = sendEmail.mock.calls.find(([to]) => to === 'claims-desk@example.test')!;
    expect(notice.html).toContain('enq-1');
    expect(notice.html).toContain('Paddington QLD 4064');
    for (const personal of ['Brien', 'sam@example.test', '0400 123 456', '12 Example Street']) {
      expect(notice.subject + notice.html).not.toContain(personal);
    }
  });

  it.each([
    ['no address is set', '', true],
    ['the email is refused', 'claims-desk@example.test', false],
  ])('saves the claim and reports it when %s', async (_why, address, sent) => {
    vi.stubEnv('CLAIM_NOTIFICATION_EMAIL', address);
    sendEmail.mockResolvedValue(sent);
    expect((await lodge()).status).toBe(201);
    expect(logError).toHaveBeenCalledWith(
      'staff were not told about a new claim',
      expect.objectContaining({ claim_id: 'enq-1' }),
    );
  });
});

it('saves no insurance answer from a claim that says it has no insurance', async () => {
  const answers = { insuranceCompany: 'Example Insurance', excessAmount: '750' };
  await lodge({ ...answers, hasInsurance: false });
  expect(JSON.stringify(save.mock.calls)).not.toMatch(/Example Insurance|750/);
  await lodge({ ...answers, hasInsurance: true });
  expect(save.mock.calls.at(-1)).toContainEqual(expect.objectContaining(answers));
});
