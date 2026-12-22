/** A claim never shows the details of another incident, even one from the same person. */
import { expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/observability', () => ({
  requestLogger: () => ({ requestId: 'r', info: vi.fn(), warn: vi.fn(), error: vi.fn() }),
  captureException: vi.fn(),
}));
vi.mock('@/lib/auth/require-session', () => ({
  getCallerIdentity: vi.fn().mockResolvedValue({ role: null, userId: null }),
}));

const later = {
  id: 'cm0000000000000000000002',
  name: 'Sam',
  email: 'sam@example.test',
  phone: null,
  message: 'Kitchen fire at another house',
  source: 'public_claim_submit',
  responded: false,
  metadata: JSON.stringify({ payload: { damageDescription: 'Kitchen fire at another house' } }),
  createdAt: new Date(),
};
vi.mock('@/lib/prisma', () => ({
  prisma: {
    insuranceClaimAU: {
      findUnique: vi.fn().mockResolvedValue({
        id: 'cm0000000000000000000001',
        clientId: 'sam@example.test',
        status: 'SUBMITTED',
        damageDescription: 'Burst pipe at the first house',
        damagePhotos: [],
        submittedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    },
    enquiry: {
      findUnique: vi.fn().mockResolvedValue(null),
      findFirst: vi.fn(async ({ where }: { where: { email?: string } }) =>
        where.email === later.email ? later : null,
      ),
    },
    lead: { findUnique: vi.fn().mockResolvedValue(null) },
  },
}));

const { GET } = await import('../route');

it('shows only what is known about the claim that was asked for', async () => {
  const res = await GET(
    new NextRequest('http://localhost/api/claims/submit?id=cm0000000000000000000001'),
  );
  const text = await res.text();
  expect(res.status).toBe(200);
  expect(text).toContain('Burst pipe at the first house');
  expect(text).not.toContain('another house');
});
