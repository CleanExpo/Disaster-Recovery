import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { forget } from '@/lib/validation/send-form';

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
  forget('forgot-password sam@example.test');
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

it('after a lost reply, a refusal keeps the advice for that address, and not for another one', async () => {
  const replies = [
    new Response('{"succ'),
    ...[1, 2].map(() =>
      Response.json(
        { success: false, error: 'We could not send the reset link.' },
        { status: 500 },
      ),
    ),
  ];
  const form = send(async () => replies.shift()!, 'lost@example.test').querySelector('form')!;
  await screen.findByRole('alert');
  fireEvent.submit(form);
  expect(await screen.findByText(/last try was not accepted/)).toHaveTextContent(
    /check your inbox and junk folder/,
  );
  expect(screen.queryByText('We could not send the reset link.')).toBeNull();
  fireEvent.change(form.querySelector('input[type=email]')!, {
    target: { value: 'other@example.test' },
  });
  fireEvent.submit(form);
  expect(await screen.findByText('We could not send the reset link.')).toBeVisible();
});
