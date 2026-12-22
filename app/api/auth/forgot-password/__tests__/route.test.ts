/** The page promises an email. It has to be sent, only to an account, and never in a flood. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { findUser, sendEmail } = vi.hoisted(() => ({ findUser: vi.fn(), sendEmail: vi.fn() }));
const afterReply: (() => unknown)[] = [];

vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: (work: () => unknown) => afterReply.push(work),
}));
vi.mock('@/lib/observability', () => ({
  requestLogger: () => ({ requestId: 'r', info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
  captureException: vi.fn(),
}));
vi.mock('@/lib/compliance/events', () => ({
  logComplianceEvent: vi.fn(),
  hashIdentifier: () => 'hash',
}));
vi.mock('@/lib/email', async (original) => ({
  ...(await original<typeof import('@/lib/email')>()),
  sendEmail,
}));
vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: findUser, update: vi.fn() },
    contractor: { findUnique: vi.fn().mockResolvedValue(null), update: vi.fn() },
  },
}));

const { POST } = await import('../route');

let caller = 0;
const ask = (email: string, ip = `203.0.113.${(caller += 1)}`) =>
  POST(
    new NextRequest('http://localhost/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
      body: JSON.stringify({ email }),
    }),
  );

beforeEach(() => {
  afterReply.length = 0;
  sendEmail.mockReset().mockResolvedValue(true);
  findUser.mockReset().mockResolvedValue({ id: 'u-1' });
});

describe('POST /api/auth/forgot-password', () => {
  it('emails the link to an account, after the reply', async () => {
    expect((await ask('sam@example.test')).status).toBe(200);
    expect(sendEmail).not.toHaveBeenCalled();
    for (const work of afterReply) await work();
    expect(sendEmail).toHaveBeenCalledTimes(1);
    const [to, email] = sendEmail.mock.calls[0];
    expect(to).toBe('sam@example.test');
    expect(email.html).toMatch(/\/reset-password\?token=[0-9a-f]{64}"/);
  });

  it('sends nothing to an unknown address and gives the same message', async () => {
    const known = await (await ask('known@example.test')).json();
    afterReply.length = 0;
    findUser.mockResolvedValue(null);
    const unknown = await ask('unknown@example.test');
    expect(unknown.status).toBe(200);
    expect((await unknown.json()).message).toBe(known.message);
    expect(afterReply).toHaveLength(0);
  });

  it('stops a flood of emails to one mailbox from many callers', async () => {
    const statuses = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await ask('flood@example.test')).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect(afterReply).toHaveLength(5);
  });

  it('stops one caller trying many addresses', async () => {
    const statuses = [];
    for (let i = 0; i < 6; i += 1)
      statuses.push((await ask(`many-${i}@example.test`, '198.51.100.7')).status);
    expect(statuses.at(-1)).toBe(429);
  });
});
