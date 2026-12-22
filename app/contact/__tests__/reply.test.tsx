/** What the contact form says when the answer to it is lost, and when it was refused. */
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MotionGlobalConfig } from 'framer-motion';
import { afterEach, expect, it, vi } from 'vitest';
import ContactClient from '../ContactClient';

vi.mock('@/lib/language-context', () => ({
  useLanguage: () => ({ language: 'en', isEnglish: true }),
}));

// The page's decoration never settles in a test browser, and is not what is tested here.
MotionGlobalConfig.skipAnimations = true;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function send(reply: () => Promise<Response>) {
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', vi.fn(reply));
  const { container } = render(<ContactClient />);
  const form = container.querySelector('form')!;
  const urgent = [...form.querySelectorAll('button[type="button"], input[type="radio"]')].find(
    (b) => /emergency|urgent/i.test(b.textContent || (b as HTMLInputElement).value || ''),
  );
  if (urgent) fireEvent.click(urgent);
  fireEvent.submit(form);
}

it.each([
  ['the connection drops', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['the reply is cut off', async () => new Response('{"succ', { status: 200 })],
  ['a gateway gives up', async () => new Response('<html>', { status: 504 })],
])('does not call a request unsent when %s', async (_, reply) => {
  await send(reply);
  expect(await screen.findByText(/check that your request reached us/)).toHaveTextContent(
    '1300 309 361',
  );
  expect(screen.queryByText(/not sent/i)).toBeNull();
});

it('says a request was not sent when the server refused it', async () => {
  await send(async () => new Response(null, { status: 429 }));
  expect(await screen.findByText(/Your request was not sent/)).toBeVisible();
});
