/** A list that could not be read must never look like a list with nothing in it. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const { claims, leads, enquiries } = vi.hoisted(() => ({
  claims: vi.fn(),
  leads: vi.fn(),
  enquiries: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    insuranceClaimAU: { findMany: claims },
    lead: { findMany: leads },
    enquiry: { findMany: enquiries },
  },
}));
vi.mock('@/lib/auth/session', () => ({
  getSessionFromCookies: async () => ({
    userId: 'u',
    email: 'sam@example.test',
    name: 'Sam',
    role: 'client',
  }),
}));
vi.mock('../AuthShellClient', () => ({
  AuthShellClient: ({ children }: { children: ReactNode }) => children,
}));

const { default: AccountPage } = await import('../page');
const show = async () => renderToStaticMarkup(await AccountPage({}));

beforeEach(() => {
  for (const list of [claims, leads, enquiries]) list.mockReset().mockResolvedValue([]);
});

it('says there are no claims only when every list was read', async () => {
  expect(await show()).toContain('No claims yet');
  enquiries.mockRejectedValue(new Error('down'));
  const page = await show();
  expect(page).not.toContain('No claims yet');
  expect(page).toMatch(/role="alert"[^>]*>[^<]*could not load all of your claims/i);
});

it('still shows the claims it could read', async () => {
  leads.mockRejectedValue(new Error('down'));
  enquiries.mockResolvedValue([
    {
      id: 'cm0000000000000000abcdefgh',
      source: 'public_claim_submit',
      responded: false,
      message: 'Burst pipe',
      createdAt: new Date(),
    },
  ]);
  const page = await show();
  expect(page).toContain('Claim abcdefgh');
  expect(page).toMatch(/could not load all of your claims/i);
});

it('lists one incident once, with the reference the customer was given and its current status', async () => {
  const createdAt = new Date();
  claims.mockResolvedValue([
    {
      id: 'insurance-1',
      claimNumber: null,
      status: 'UNDER_REVIEW',
      createdAt,
      damageDescription: '',
    },
    {
      id: 'insurance-2',
      claimNumber: 'IAG-7',
      status: 'SUBMITTED',
      createdAt,
      damageDescription: '',
    },
  ]);
  enquiries.mockResolvedValue([
    {
      id: 'cm0000000000000000abcdefgh',
      source: 'public_claim_submit',
      responded: false,
      message: 'Burst pipe',
      metadata: JSON.stringify({ payload: {}, insuranceClaimAuId: 'insurance-1' }),
      createdAt,
    },
  ]);
  const page = await show();
  expect(page).toContain('Claim abcdefgh');
  expect(page).toContain('IAG-7');
  expect(page).not.toContain('nsurance-1');
  const row = page.split('<li').find((item) => item.includes('Claim abcdefgh'));
  expect(row).toMatch(/under.review/i);
});
