/** What the booking page sends is saved as written, at the right moment for where the property is. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

beforeEach(() => {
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

  it('names a bad answer and saves nothing', async () => {
    const res = await book({ phone: '12' });
    expect(res.status).toBe(400);
    expect((await res.json()).message).toMatch(/^Please check the phone number/);
    expect(create).not.toHaveBeenCalled();
  });

  it('says a booking was not saved when the database refuses it, and sends no email', async () => {
    create.mockRejectedValue(new Error('down'));
    const res = await book();
    expect(res.status).toBe(500);
    expect((await res.json()).message).toMatch(/not saved/);
    expect(afterReply).toHaveLength(0);
  });
});
