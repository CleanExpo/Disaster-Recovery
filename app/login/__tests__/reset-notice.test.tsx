/** "Password updated" appears once, straight after a password really was changed, and never from an address alone. */
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const push = vi.hoisted(() => vi.fn());
let query = '';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(query),
}));
vi.mock('@/components/antigravity', () => ({
  AntigravityNavbar: () => null,
  AntigravityFooter: () => null,
}));
const { default: LoginPage } = await import('../page');
const { default: ResetPage } = await import('../../reset-password/page');

const reset = async (reply: unknown) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(reply)));
  query = 'token=t';
  render(<ResetPage />);
  for (const label of ['New password', 'Confirm password'])
    fireEvent.change(screen.getByLabelText(label), { target: { value: 'made-up-words' } });
  fireEvent.submit(screen.getByLabelText('New password').closest('form')!);
};
const notice = () => screen.queryByText(/Password updated/);

beforeEach(() => {
  push.mockReset();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('is not shown for an address someone kept', () => {
  query = 'reset=true';
  render(<LoginPage />);
  expect(notice()).toBeNull();
});

it('is shown once after a real change, and not on a refresh', async () => {
  await reset({ success: true });
  await waitFor(() => expect(push).toHaveBeenCalledWith('/login?reset=true'));
  cleanup();
  query = 'reset=true';
  render(<LoginPage />);
  expect(notice()).not.toBeNull();
  cleanup();
  render(<LoginPage />);
  expect(notice()).toBeNull();
});

it('does not move on when the reply never says the password changed', async () => {
  await reset({});
  expect((await screen.findByRole('alert')).textContent).toMatch(/could not confirm/i);
  expect(push).not.toHaveBeenCalled();
});
