/** When the database goes away while a record is being saved, it may have been saved: no route may say that it was not. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { confirmed, notSaved } from '@/lib/validation/receipt';

type Fault = Error & { code?: string };
const db = vi.hoisted(() => ({
  fault: new Error('none') as Fault,
  insurance: null as Fault | null, // the claim route's second write, when it has a fault of its own
}));
vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: vi.fn(),
}));
vi.mock('@/lib/observability', () => ({
  requestLogger: () => ({ requestId: 'r', info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
  captureException: vi.fn(),
}));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
vi.mock('@/lib/compliance/events', () => ({
  logComplianceEvent: vi.fn(),
  hashIdentifier: () => 'h',
}));
vi.mock('@/lib/encryption', () => ({ encrypt: (s: string) => s, isConfigured: () => true }));
vi.mock('@/lib/email', async (original) => ({
  ...(await original<typeof import('@/lib/email')>()),
  sendEmail: vi.fn().mockResolvedValue(true),
}));
vi.mock('@/lib/auth/require-session', () => ({
  getCallerIdentity: vi.fn().mockResolvedValue({ role: 'anonymous' }),
}));
// Reads find nothing. Every write fails with the fault of the test.
vi.mock('@/lib/prisma', () => {
  const model = (table: string) =>
    new Proxy(
      {},
      {
        get: (_, method) => async () => {
          if (String(method).startsWith('find')) return null;
          throw (table === 'insuranceClaimAU' && db.insurance) || db.fault;
        },
      },
    );
  return {
    prisma: new Proxy(
      {},
      { get: (_, name) => (name === 'then' ? undefined : model(String(name))) },
    ),
  };
});

const person = {
  email: 'sam@example.test',
  phone: '0400 123 456',
  suburb: 'Paddington',
  state: 'QLD',
  postcode: '4064',
};
const ROUTES: Array<
  [string, () => Promise<{ POST: (r: NextRequest) => Promise<Response> }>, object]
> = [
  [
    'booking',
    () => import('../../app/api/bookings/create/route'),
    {
      ...person,
      serviceType: 'water',
      urgency: 'planning',
      propertyType: 'residential',
      date: '2026-12-22',
      time: '09:00',
      firstName: 'Sam',
      preferredContact: 'sms',
      streetAddress: '12 Example Street',
      hasInsurance: false,
    },
  ],
  [
    'claim',
    () => import('../../app/api/claims/submit/route'),
    {
      ...person,
      fullName: 'Sam',
      propertyAddress: '12 Example Street',
      damageTypes: ['Water/Flood Damage'],
      damageDescription: 'Burst pipe',
      urgencyLevel: 'urgent',
      calloutFeeAcknowledged: true,
    },
  ],
  [
    'contact',
    () => import('../../app/api/contact/submit/route'),
    {
      ...person,
      name: 'Sam Example',
      message: 'Water through two rooms of the house.',
      service: 'water',
      urgency: 'routine',
    },
  ],
  [
    'signup',
    () => import('../../app/api/auth/signup/route'),
    { ...person, name: 'Sam', password: 'Long-enough-1' },
  ],
];
const send = async (load: (typeof ROUTES)[number][1], body: object) => {
  const { POST } = await load();
  const res = await POST(
    new NextRequest('http://localhost/api', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
  return { status: res.status, ok: res.ok, reply: await res.json() };
};

beforeEach(
  () => void vi.useFakeTimers({ now: new Date('2026-12-21T00:00:00Z'), toFake: ['Date'] }),
);
afterEach(() => {
  db.insurance = null;
  vi.useRealTimers();
});

const LOST: Array<[string, Error & { code?: string }]> = [
  [
    'the connection closed',
    Object.assign(new Error('Server has closed the connection.'), { code: 'P1017' }),
  ],
  ['the network timed out', new Error('read ETIMEDOUT')],
];
it.each(ROUTES.flatMap(([name, ...rest]) => LOST.map((lost) => [name, ...lost, ...rest] as const)))(
  '%s: %s during the save, so nobody is told it was not saved',
  async (_, __, fault, load, body) => {
    db.fault = fault;
    const { status, ok, reply } = await send(load, body);
    expect(status).toBeGreaterThanOrEqual(500);
    expect(confirmed(ok, reply)).toBe(false);
    expect(notSaved(status, reply)).toBe(false);
    expect(JSON.stringify(reply)).not.toMatch(/not saved|could not save|could not create/);
  },
);

it.each(ROUTES)(
  '%s: the database refused the row, and the reply says it was not saved',
  async (_, load, body) => {
    db.fault = new Error(
      'QueryError(PostgresError { code: "23514", message: "new row violates check constraint" })',
    );
    const { status, reply } = await send(load, body);
    expect(status).toBeGreaterThanOrEqual(500);
    expect(notSaved(status, reply)).toBe(true);
  },
);

const CUT_OFF: Fault = Object.assign(new Error('Server has closed the connection.'), {
  code: 'P1017',
});
const REFUSED: Fault = Object.assign(new Error('Foreign key constraint failed'), { code: 'P2003' });
it.each([
  ['the first write is cut off and the second refused', CUT_OFF, REFUSED, false],
  ['the first write is refused and the second cut off', REFUSED, CUT_OFF, false],
  ['both writes are refused', REFUSED, REFUSED, true],
])('claim: %s', async (_, enquiry, insurance, saidNotSaved) => {
  db.fault = enquiry;
  db.insurance = insurance;
  const { status, reply } = await send(ROUTES[1][1], ROUTES[1][2]);
  expect(status).toBe(503);
  expect(notSaved(status, reply)).toBe(saidNotSaved);
});
