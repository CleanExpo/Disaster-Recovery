/** What a form may say when it gets no receipt, and that every form asks the one sender. */
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { sendForm } from '../send-form';

const say = {
  unknown: 'Unknown.',
  refused: 'Not sent.',
  earlier: 'An earlier one may be with us.',
  from: 'message' as const,
  id: (reply: Record<string, unknown>) => reply.id,
};
const send = (reply: () => Promise<Response>) => {
  vi.stubGlobal('fetch', vi.fn(reply));
  return sendForm('/api/x', {}, say);
};
const no = (message: unknown, init: ResponseInit = { status: 500 }) =>
  send(async () => Response.json({ success: false, message }, init));
afterEach(() => void vi.unstubAllGlobals());

it('a receipt is told with its number', async () => {
  expect(await send(async () => Response.json({ success: true, id: 'r-1' }))).toMatchObject({
    saved: true,
    id: 'r-1',
  });
});

it.each([
  ['lost', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['cut off', async () => new Response('{"succ')],
])('a reply that was %s is not known', async (_, reply) => {
  expect(await send(reply)).toMatchObject({ saved: false, refused: false, message: 'Unknown.' });
});

it('every refusal, also the first, says what an earlier try may have done: the page cannot know there was none', async () => {
  const message = 'We said no. An earlier one may be with us.';
  expect(await no('We said no.')).toMatchObject({ refused: true, message });
  expect(await no('We said no.')).toMatchObject({ refused: true, message });
});

it('words without a full stop get one', async () => {
  expect(await no('User already exists')).toMatchObject({
    message: 'User already exists. An earlier one may be with us.',
  });
});

it.each([{ reason: 'busy' }, ['busy'], 7, ' ', null])(
  '%j is not shown as words',
  async (message) => {
    expect(await no(message)).toMatchObject({
      message: 'Not sent. An earlier one may be with us.',
    });
  },
);

it.each([
  ['90', 90],
  ['Infinity', 60],
  ['-5', 60],
  ['soon', 60],
  ['1e9', 60],
])('a wait of %s is told as %i seconds', async (header, seconds) => {
  const init = { status: 429, headers: { 'Retry-After': header } };
  expect(await no('Busy.', init)).toMatchObject({ retryAfter: seconds });
});

it('keeps nothing about a try, so there is no memory that can be wrong', () => {
  const source = readFileSync('src/lib/validation/send-form.ts', 'utf8');
  expect(source).not.toMatch(/Storage|new Map|^let /m);
});

it.each([
  'app/contact/ContactClient.tsx',
  'app/schedule/ScheduleClient.tsx',
  'app/claim/ClaimFormClient.tsx',
  'app/signup/page.tsx',
  'app/forgot-password/page.tsx',
  'app/reset-password/page.tsx',
])('%s sends through the one sender and judges no reply itself', (page) => {
  const source = readFileSync(page, 'utf8');
  expect(source).toContain('await sendForm(');
  expect(source).toMatch(/earlier: /);
  expect(source).not.toMatch(/\bfetch\(|\b(notSaved|confirmed|receipt)\(/);
});
