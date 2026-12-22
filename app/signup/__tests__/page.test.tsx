import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/language-context', () => ({
  useLanguage: () => ({ language: 'en', isEnglish: true }),
}));
const { default: Page } = await import('../page');

afterEach(() => {
  cleanup();
  push.mockReset();
  vi.unstubAllGlobals();
});

const send = (reply: () => Promise<Response>, email = 'sam@example.test') => {
  vi.stubGlobal('fetch', vi.fn(reply));
  const { container } = render(<Page />);
  const box = container.querySelector('input[type=email]')!;
  fireEvent.change(box, { target: { value: email } });
  fireEvent.submit(container.querySelector('form')!);
  return container;
};

const UNKNOWN: Array<[string, () => Promise<Response>]> = [
  ['the connection drops', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['a gateway gives up', async () => new Response('<html>', { status: 504 })],
  ['the reply is cut off', async () => new Response('{"succ')],
  ['the reply is empty', async () => Response.json({})],
];

it.each(UNKNOWN)('when %s, does not say whether the account was made', async (_, reply) => {
  send(reply);
  expect(await screen.findByRole('alert')).toHaveTextContent(/could not tell whether your account/);
  expect(push).not.toHaveBeenCalled();
});

it('tells our own refusal as it is', async () => {
  send(async () => Response.json({ error: 'User already exists' }, { status: 400 }));
  expect(await screen.findByText(/^User already exists/)).toBeVisible();
});

it('goes to sign in only when the server says the account was made', async () => {
  send(async () => Response.json({ success: true, user: { id: 'u1' } }));
  await vi.waitFor(() => expect(push).toHaveBeenCalledWith('/login?registered=true'));
});

it('a refusal says what an earlier try without an answer may have done', async () => {
  send(async () =>
    Response.json({ success: false, error: 'We could not create your account.' }, { status: 500 }),
  );
  expect(await screen.findByText(/We could not create your account/)).toHaveTextContent(
    /earlier try got no answer.*try to sign in/,
  );
});
