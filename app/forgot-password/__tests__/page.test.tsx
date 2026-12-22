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

const send = (reply: () => Promise<Response>) => {
  vi.stubGlobal('fetch', vi.fn(reply));
  const { container } = render(<Page />);
  fireEvent.submit(container.querySelector('form')!);
};

const UNKNOWN: Array<[string, () => Promise<Response>]> = [
  ['the connection drops', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['a gateway gives up', async () => new Response('<html>', { status: 504 })],
  ['the reply is cut off', async () => new Response('{"succ')],
  ['the reply is empty', async () => Response.json({})],
];

it.each(UNKNOWN)('when %s, does not say whether the email was sent', async (_, reply) => {
  send(reply);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    /could not confirm.*check your inbox and junk folder/i,
  );
  expect(document.body.textContent).not.toMatch(/could not send|have been sent/);
});

it.each([
  [429, { error: 'Too many requests. Please try again in 60 seconds.' }],
  [500, { success: false, error: 'We could not send the reset link. Please try again later.' }],
])('a %s from our own server is told as it is', async (status, reply) => {
  send(async () => Response.json(reply, { status }));
  expect(await screen.findByText(reply.error)).toBeVisible();
});

it('says instructions were sent only when the server says so', async () => {
  send(async () => Response.json({ success: true, message: 'Instructions have been sent.' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Instructions have been sent.');
});
