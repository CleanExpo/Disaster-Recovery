import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { forget } from '@/lib/validation/send-form';

const push = vi.hoisted(() => vi.fn());
const link = vi.hoisted(() => ({ search: 'token=t' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(link.search),
}));
vi.mock('@/lib/language-context', () => ({
  useLanguage: () => ({ language: 'en', isEnglish: true }),
}));
const { default: ResetPasswordPage } = await import('../page');

afterEach(() => {
  cleanup();
  forget('reset-password t');
  link.search = 'token=t';
  vi.unstubAllGlobals();
});

it.each(['null', '{}', 'not json'])(
  'a reply of %s proves neither success nor failure',
  async (body) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(body)),
    );
    const { container } = render(<ResetPasswordPage />);
    container
      .querySelectorAll('input[type=password]')
      .forEach((box) => fireEvent.change(box, { target: { value: 'Long-enough-1' } }));
    fireEvent.submit(container.querySelector('form')!);
    expect(await screen.findByText(/could not confirm that your password changed/)).toBeVisible();
    expect(push).not.toHaveBeenCalled();
  },
);

it.each([
  ['the connection drops', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['a gateway gives up', async () => new Response('<html>', { status: 504 })],
])('does not say the reset failed when %s', async (_, reply) => {
  vi.stubGlobal('fetch', vi.fn(reply));
  const { container } = render(<ResetPasswordPage />);
  fireEvent.submit(container.querySelector('form')!);
  expect(await screen.findByText(/could not confirm that your password changed/)).toBeVisible();
});

it.each([408, 500, 504])('does not believe success on a %s', async (status) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ success: true }, { status })),
  );
  const { container } = render(<ResetPasswordPage />);
  fireEvent.submit(container.querySelector('form')!);
  expect(await screen.findByText(/could not confirm that your password changed/)).toBeVisible();
  expect(push).not.toHaveBeenCalled();
});

it('after a lost reply, a used link is not told as a failed reset', async () => {
  const replies = [
    new Response('{"succ'),
    Response.json({ error: 'Invalid or expired reset link' }, { status: 400 }),
  ];
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => replies.shift()!),
  );
  const { container } = render(<ResetPasswordPage />);
  fireEvent.submit(container.querySelector('form')!);
  await screen.findByText(/could not confirm that your password changed/);
  fireEvent.submit(container.querySelector('form')!);
  expect(await screen.findByText(/last try was not accepted/)).toHaveTextContent(
    /try signing in with the new one/,
  );
  expect(screen.queryByText(/Invalid or expired/)).toBeNull();
});

it('a token pasted with a space is the same token without it', async () => {
  link.search = '';
  const replies = [new Response('{"succ'), new Response(null, { status: 429 })];
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => replies.shift()!),
  );
  const { container } = render(<ResetPasswordPage />);
  const box = screen.getByLabelText('Reset token');
  fireEvent.change(box, { target: { value: 't ' } });
  fireEvent.submit(container.querySelector('form')!);
  await screen.findByText(/could not confirm that your password changed/);
  fireEvent.change(box, { target: { value: 't' } });
  fireEvent.submit(container.querySelector('form')!);
  expect(await screen.findByText(/last try was not accepted/)).toBeVisible();
});
