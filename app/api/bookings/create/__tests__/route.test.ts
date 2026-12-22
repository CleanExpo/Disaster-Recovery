/** What the booking page sends is saved as written, at the right moment for where the property is. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { create, sendEmail } = vi.hoisted(() => ({ create: vi.fn(), sendEmail: vi.fn() }));
const afterReply: (() => unknown)[] = [];

vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: (work: () => unknown) => afterReply.push(work),
}));
vi.mock('@/lib/observability', () => ({
  requestLogger: () => ({ requestId: 'r', info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
  captureException: vi.fn(),
}));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: vi.fn().mockResolvedValue({ allowed: true }) }));
vi.mock('@/lib/compliance/events', () => ({ logComplianceEvent: vi.fn() }));
vi.mock('@/lib/encryption', () => ({ encrypt: vi.fn(), isConfigured: () => true }));
vi.mock('@/lib/email', async (original) => ({
  ...(await original<typeof import('@/lib/email')>()),
  sendEmail,
}));
vi.mock('@/lib/prisma', () => ({ prisma: { booking: { create } } }));

const { POST } = await import('../route');

const booking = {
  serviceType: 'water',
  urgency: 'planning',
  propertyType: 'residential',
  estimatedDamage: '5000-10000',
  date: '2026-12-22',
  time: '09:00',
  firstName: 'Mononym',
  company: 'Example Pty Ltd',
  email: 'sam@example.test',
  phone: '021 123 4567',
  preferredContact: 'sms',
  streetAddress: '12 Example Street',
  suburb: 'Ponsonby',
  state: 'NZ',
  postcode: '1011',
  hasInsurance: false,
};

const book = (change: Record<string, unknown> = {}) =>
  POST(
    new NextRequest('http://localhost/api/bookings/create', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...booking, ...change }),
    }),
  );

afterEach(() => vi.useRealTimers());
beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-21T00:00:00Z'), toFake: ['Date'] });
  afterReply.length = 0;
  sendEmail.mockReset().mockResolvedValue(true);
  create
    .mockReset()
    .mockImplementation(async ({ data }) => ({ ...data, id: 'b-1', createdAt: new Date() }));
});

describe('POST /api/bookings/create', () => {
  it('saves every answer the page can give, New Zealand and one-word names included', async () => {
    const res = await book();
    expect(res.status).toBe(201);
    expect((await res.json()).booking.reference).toMatch(/^DRA-NZ-/);
    const { data } = create.mock.calls[0][0];
    expect(data).toMatchObject({
      serviceState: 'NZ',
      scheduledDate: new Date('2026-12-21T20:00:00Z'), // 9am in Auckland
      estimatedCostAUD: 10000,
    });
    expect(data.description).toContain('Contact: Mononym, Example Pty Ltd');
    expect(data.description).toContain('Asked for: 22/12/2026, 09:00 local time');
  });

  it.each([
    [{ state: 'NSW', postcode: '2880', clock: 'Australia/Broken_Hill' }, '2026-12-21T22:30:00.000Z'],
    [{ state: 'NSW', postcode: '2880', clock: 'Australia/Sydney' }, '2026-12-21T22:00:00.000Z'],
    [{ state: 'NSW', postcode: '2000' }, '2026-12-21T22:00:00.000Z'],
    [{ state: 'NZ', postcode: '8942' }, '2026-12-21T19:15:00.000Z'],
  ])('saves 9am on the clock at the property: %j', async (where, expected) => {
    expect((await book(where)).status).toBe(201);
    expect(create.mock.calls[0][0].data.scheduledDate.toISOString()).toBe(expected);
  });

  it('asks which clock when the postcode has two, and tells the contractor the answer', async () => {
    const twoClocks = { state: 'NSW', postcode: '2880' };
    const res = await book(twoClocks);
    expect(res.status).toBe(400);
    expect((await res.json()).message).toMatch(/^Please say which clock the property uses/);
    expect(create).not.toHaveBeenCalled();
    // Nobody named a clock time, so nothing depends on it.
    expect((await book({ ...twoClocks, time: 'Emergency' })).status).toBe(201);
    await book({ ...twoClocks, clock: 'Australia/Broken_Hill' });
    expect(create.mock.calls[1][0].data.description).toContain('09:00 local time (Broken Hill time');
  });

  it('has no clock time for "as soon as possible"', async () => {
    expect((await book({ time: 'Emergency' })).status).toBe(201);
    const { data } = create.mock.calls[0][0];
    expect(data.scheduledDate).toBeNull();
    expect(data.description).toContain('as soon as possible');
  });

  it('promises the customer no arrival time and nothing before the booking is saved', async () => {
    await book({ urgency: 'emergency' });
    expect(sendEmail).not.toHaveBeenCalled();
    for (const work of afterReply) await work();
    const [, copy] = sendEmail.mock.calls.find(([to]) => to === 'sam@example.test')!;
    expect(copy.html).toContain('within 24 hours where possible');
    expect(copy.html).not.toMatch(/30 minutes|hours<|on the way/i);
  });

  it('confirms no time that a contractor has not agreed to, however urgent it is', async () => {
    const res = await book({ urgency: 'emergency' });
    expect((await res.json()).booking.status).toBe('pending_confirmation');
    expect(create.mock.calls[0][0].data).toMatchObject({
      status: 'PENDING',
      emergencyResponseLevel: 'EMERGENCY',
    });
  });

  it('keeps the damage range the customer chose, not only a number made from it', async () => {
    await book({ estimatedDamage: '25000-50000' });
    await book({ estimatedDamage: '50000+' });
    const [first, second] = create.mock.calls.map(([{ data }]) => data.description);
    expect(first).toContain('Estimated damage: 25000-50000');
    expect(second).toContain('Estimated damage: 50000+');
  });

  it('refuses a time that has passed on the clock at the property', async () => {
    vi.setSystemTime(new Date('2026-12-21T20:30:00Z')); // 9:30am on 22/12 in Auckland, 6:30am in Brisbane
    const late = await book();
    expect(late.status).toBe(400);
    expect((await late.json()).message).toMatch(/time has already passed/);
    expect(create).not.toHaveBeenCalled();
    expect((await book({ state: 'QLD', postcode: '4064' })).status).toBe(201);
  });

  it.each([
    ['30 February', { date: '2027-02-30' }],
    ['month 13', { date: '2027-13-01' }],
    ['29:90', { time: '29:90' }],
    ['24:00', { time: '24:00' }],
    ['month 13 as soon as possible', { date: '2027-13-01', time: 'Emergency' }],
    ['the hour daylight saving skips', { state: 'NSW', date: '2027-10-03', time: '02:30' }],
  ])('refuses a time that no clock shows: %s', async (_, change) => {
    const res = await book(change);
    expect(res.status).toBe(400);
    expect((await res.json()).message).toMatch(/^Please check the date and time/);
    expect(create).not.toHaveBeenCalled();
  });

  it('refuses "as soon as possible" for a day long gone, but not when the browser is a day behind', async () => {
    expect((await book({ time: 'Emergency', date: '2001-01-02' })).status).toBe(400);
    expect(create).not.toHaveBeenCalled();
    vi.setSystemTime(new Date('2026-12-22T15:00:00Z')); // 23/12 in Auckland, still 22/12 in Perth
    expect((await book({ time: 'Emergency' })).status).toBe(201);
  });

  it.each(['USD -12.5', '9007199254740993', '1-2', '-5'])(
    'refuses an estimate the page never offers: %s',
    async (estimatedDamage) => {
      expect((await book({ estimatedDamage })).status).toBe(400);
      expect(create).not.toHaveBeenCalled();
    },
  );

  it.each([{ firstName: '  ' }, { suburb: '   ' }, { streetAddress: '       ' }])(
    'refuses an answer made only of spaces: %j',
    async (change) => {
      expect((await book(change)).status).toBe(400);
      expect(create).not.toHaveBeenCalled();
    },
  );

  it('gives two bookings made in the same instant two references', async () => {
    const [a, b] = [await (await book()).json(), await (await book()).json()];
    expect(a.booking.reference).not.toBe(b.booking.reference);
  });

  it('names a bad answer and saves nothing', async () => {
    const res = await book({ phone: '12' });
    expect(res.status).toBe(400);
    expect((await res.json()).message).toMatch(/^Please check the phone number/);
    expect(create).not.toHaveBeenCalled();
  });

  it('says a booking was not saved when the database refuses it, and sends no email', async () => {
    create.mockRejectedValue(new Error('PostgresError { code: "23514", message: "no" }'));
    const res = await book();
    expect(res.status).toBe(500);
    expect((await res.json()).message).toMatch(/not saved/);
    expect(afterReply).toHaveLength(0);
  });
});
