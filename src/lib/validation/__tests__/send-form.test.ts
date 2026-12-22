/** What a form may say after several tries, and that every form asks the one sender. */
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const say = {
  unknown: 'Unknown.',
  refused: 'Not sent.',
  from: 'message' as const,
  id: (reply: Record<string, unknown>) => reply.id,
};
const LOST = () => Promise.reject(new TypeError('Failed to fetch'));
const CUT = async () => new Response('{"succ');
const NO = async () => Response.json({ success: false, message: 'We said no.' }, { status: 500 });
const YES = async () => Response.json({ success: true, id: 'r-1' });
const EARLIER = 'The last try was not accepted, but an earlier one may have been. Unknown.';

let send: (form: string, ...replies: Array<() => Promise<Response>>) => Promise<string[]>;
const load = async () => {
  vi.resetModules();
  const { sendForm } = await import('../send-form');
  send = async (form, ...replies) => {
    const said: string[] = [];
    for (const reply of replies) {
      vi.stubGlobal('fetch', vi.fn(reply));
      const sent = await sendForm(form, '/api/x', {}, say);
      said.push(sent.saved ? sent.id : sent.message);
    }
    return said;
  };
};
beforeEach(async () => {
  localStorage.clear();
  await load();
});
afterEach(() => void vi.unstubAllGlobals());

it('a refusal is told as it is until some try went without an answer', async () => {
  expect(await send('f', NO, NO)).toEqual(['We said no.', 'We said no.']);
  expect(await send('f', LOST, NO, NO)).toEqual(['Unknown.', EARLIER, EARLIER]);
  expect(await send('g', NO), 'another form has its own memory').toEqual(['We said no.']);
});

it('a receipt ends the doubt', async () => {
  expect(await send('f', CUT, YES, NO)).toEqual(['Unknown.', 'r-1', 'We said no.']);
});

it('only the doubt about a claim outlives the page, because only its answers do', async () => {
  await send('claim', LOST);
  await send('contact', LOST);
  await load();
  expect(await send('claim', NO)).toEqual([EARLIER]);
  expect(await send('contact', NO)).toEqual(['We said no.']);
});

it('the doubt about a claim outlives its draft, and ends after a month', async () => {
  await send('claim', LOST);
  await load();
  const day = 24 * 60 * 60 * 1000,
    now = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(now + 29 * day);
  expect(await send('claim', NO)).toEqual([EARLIER]);
  const later = now + 31 * day;
  vi.spyOn(Date, 'now').mockReturnValue(later);
  expect(await send('claim', NO)).toEqual(['We said no.']);
  vi.restoreAllMocks();
});

it('a refusal in one tab leaves the doubt of a later try in another', async () => {
  const { sendForm } = await import('../send-form');
  let refuse = (_: Response) => {};
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>((done) => (refuse = done))),
  );
  const slow = sendForm('claim', '/api/x', {}, say);
  await load(); // The other tab.
  await send('claim', LOST);
  refuse(await NO());
  await slow;
  await load();
  expect(await send('claim', NO)).toEqual([EARLIER]);
});

it.each(['contact', 'claim'])(
  '%s: one person’s lost try says nothing about another person’s, but a corrected detail is the same person',
  async (form) => {
    const { sendForm } = await import('../send-form');
    const from = async (who: string[], reply: () => Promise<Response>) => {
      vi.stubGlobal('fetch', vi.fn(reply));
      const sent = await sendForm(form, '/api/x', {}, { ...say, who });
      return sent.saved ? sent.id : sent.message;
    };
    await from(['a@example.com', '0400 000 001'], LOST);
    expect(await from(['b@example.com', '0400 000 002'], NO)).toBe('We said no.');
    expect(await from(['B@example.com ', '0400 000 002'], YES)).toBe('r-1');
    expect(await from(['corrected@example.com', '0400000001'], NO)).toBe(EARLIER);
    expect(await from([' A@example.com', '0400 000 003'], NO)).toBe(EARLIER);
    for (const phone of ['0400-000-001', '(0400) 000.001', '+61 400 000 001', '+61 0400 000 001'])
      expect(await from(['corrected@example.com', phone], NO), phone).toBe(EARLIER);
    // What is kept in the browser does not say who it was.
    expect(JSON.stringify(localStorage)).not.toMatch(/example|0400/);
  },
);

it('a page closed while it waits leaves the doubt behind', async () => {
  void send('claim', () => new Promise<Response>(() => {}));
  await load();
  expect(await send('claim', NO)).toEqual([EARLIER]);
});

it('a browser that keeps nothing still remembers on the page', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('full');
  });
  expect(await send('claim', LOST, NO)).toEqual(['Unknown.', EARLIER]);
  vi.restoreAllMocks();
});

it.each([{ reason: 'busy' }, ['busy'], 7, ' ', null])(
  '%j is not shown as words',
  async (message) => {
    const reply = async () => Response.json({ success: false, message }, { status: 429 });
    expect(await send('f', reply)).toEqual(['Not sent.']);
  },
);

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
  expect(source).not.toMatch(/\bfetch\(|\b(notSaved|confirmed|receipt)\(/);
});

it('a person without any detail yet is nobody we know, and giving up their claim keeps the others', async () => {
  await send('claim', LOST);
  const { mayBeWithUs, forget, sendForm } = await import('../send-form');
  forget('claim');
  vi.stubGlobal('fetch', vi.fn(LOST));
  await sendForm('claim', '/api/x', {}, { ...say, who: ['a@example.com', '0400 000 001'] });
  expect(mayBeWithUs('claim', ['', ''])).toBe(false);
  forget('claim', ['', '']);
  expect(mayBeWithUs('claim', ['a@example.com', ''])).toBe(true);
});

it('a late receipt settles the tries before it, not one made after it', async () => {
  const { sendForm } = await import('../send-form');
  const who = ['a@example.com', '0400 000 001'];
  let receive = (_: Response) => {};
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>((done) => (receive = done))),
  );
  const slow = sendForm('claim', '/api/x', {}, { ...say, who });
  await load(); // The other tab.
  const other = await import('../send-form');
  vi.stubGlobal('fetch', vi.fn(LOST));
  await other.sendForm('claim', '/api/x', {}, { ...say, who });
  receive(await YES());
  expect((await slow).saved).toBe(true);
  await load();
  expect((await import('../send-form')).mayBeWithUs('claim', who)).toBe(true);
});

it.each([
  ['+61 2 9123 4567', '+64 29 123 4567', false],
  ['+61 2 9123 4567', '02 9123 4567', true],
  ['0291234567', '+64 29 123 4567', true],
  ['+1 202 555 0100', '+1 202 555 0101', false],
])('%s and %s: the same number is %s', async (one, two, same) => {
  const { sendForm, mayBeWithUs } = await import('../send-form');
  vi.stubGlobal('fetch', vi.fn(LOST));
  await sendForm('contact', '/api/x', {}, { ...say, who: ['', one] });
  expect(mayBeWithUs('contact', ['', two])).toBe(same);
});

it('a try older than a month is not kept', async () => {
  await send('claim', LOST);
  const [old] = Object.keys(JSON.parse(localStorage.getItem('dr-claim-may-have-arrived')!));
  await load();
  const later = Date.now() + 31 * 24 * 60 * 60 * 1000;
  vi.spyOn(Date, 'now').mockReturnValue(later);
  await send('claim', LOST);
  vi.restoreAllMocks();
  expect(localStorage.getItem('dr-claim-may-have-arrived')).not.toContain(old);
});
