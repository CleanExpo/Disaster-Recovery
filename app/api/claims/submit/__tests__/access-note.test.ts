/** How to get into someone's property is kept encrypted, in every record a claim writes. */
import { randomBytes } from 'node:crypto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { decrypt } from '@/lib/encryption';

const db = vi.hoisted(() => ({
  enquiryCreate: vi.fn(),
  enquiryFind: vi.fn(),
  enquiryUpdate: vi.fn(),
  insuranceCreate: vi.fn(),
}));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
vi.mock('@/lib/compliance/events', () => ({
  logComplianceEvent: vi.fn(),
  hashIdentifier: () => 'hash',
}));
vi.mock('@/lib/auth/require-session', () => ({
  getCallerIdentity: vi.fn().mockResolvedValue({ role: 'anonymous' }),
}));
vi.mock('@/lib/notifications', () => ({ dispatchClaimStatusNotification: vi.fn() }));
vi.mock('@/lib/email', async (original) => ({
  ...(await original<typeof import('@/lib/email')>()),
  sendEmail: vi.fn().mockResolvedValue(true),
}));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    insuranceClaimAU: { create: db.insuranceCreate },
    enquiry: { create: db.enquiryCreate, findUnique: db.enquiryFind, update: db.enquiryUpdate },
  },
}));

const { POST } = await import('../route');

const NOTE = 'Spare key under the third pot';
const lodge = (change: Record<string, unknown>) =>
  POST(
    new NextRequest('http://localhost/api/claims/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Sam Example',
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
  vi.stubEnv('ENCRYPTION_SECRET', randomBytes(32).toString('hex'));
  Object.values(db).forEach((fn) => fn.mockReset());
  db.enquiryCreate.mockImplementation(async ({ data }) => {
    db.enquiryFind.mockResolvedValue({ id: 'enq-1', ...data });
    return { id: 'enq-1', createdAt: new Date('2027-01-01T00:00:00Z') };
  });
});
afterEach(() => vi.unstubAllEnvs());

it.each([
  ['both records save', () => db.insuranceCreate.mockResolvedValue({ id: 'claim-1' }), 1],
  [
    'only the enquiry saves',
    () => db.insuranceCreate.mockRejectedValue(new Error('no such booking')),
    0,
  ],
])('the entry note is never written in plain text when %s', async (_, arrange, links) => {
  arrange();
  expect((await lodge({ accessInstructions: NOTE })).status).toBe(201);

  const writes = [db.enquiryCreate, db.insuranceCreate, db.enquiryUpdate].flatMap(
    (fn) => fn.mock.calls,
  );
  expect(JSON.stringify(writes)).not.toContain(NOTE);

  // Still there for whoever turns the enquiry into a claim, along with everything else.
  const { payload } = JSON.parse(db.enquiryCreate.mock.calls[0][0].data.metadata);
  expect(payload.accessInstructions).toMatch(/^aes:v1:/); // not the readable development format
  expect(await decrypt(payload.accessInstructions)).toBe(NOTE);
  expect(payload.propertyAddress).toBe('12 Example Street');

  // The claim record, and the update that links the two, keep the same encrypted note.
  expect(db.insuranceCreate.mock.calls[0][0].data.accessInstructions).toBe(
    payload.accessInstructions,
  );
  expect(db.enquiryUpdate).toHaveBeenCalledTimes(links);
  for (const [{ data }] of db.enquiryUpdate.mock.calls) {
    expect(JSON.parse(data.metadata)).toMatchObject({ payload, insuranceClaimAuId: 'claim-1' });
  }
});

it.each([undefined, ''])('a claim with no entry note (%j) saves without one', async (note) => {
  db.insuranceCreate.mockRejectedValue(new Error('no such booking'));
  expect((await lodge({ accessInstructions: note })).status).toBe(201);
  const { payload } = JSON.parse(db.enquiryCreate.mock.calls[0][0].data.metadata);
  expect(payload.accessInstructions).toBeUndefined();
});
