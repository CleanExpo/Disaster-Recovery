/** The receipt repeats what was sent, whatever happens on the page while it is being saved. */
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { forget } from '@/lib/validation/send-form';
import ScheduleClient from '../ScheduleClient';

vi.mock('@/lib/language-context', () => ({
  useLanguage: () => ({ language: 'en', isEnglish: true }),
}));

afterEach(() => {
  cleanup();
  forget('booking');
  vi.unstubAllGlobals();
});

async function request(send: () => Promise<Response>) {
  vi.stubGlobal('scrollTo', vi.fn());
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', send);
  const { container } = render(<ScheduleClient />);
  const buttons = () => [...container.querySelectorAll('form button')];
  const next = () => fireEvent.click(screen.getByRole('button', { name: /Next/ }));
  fireEvent.click(buttons().find((b) => b.textContent?.includes('Water Damage'))!);
  next();
  fireEvent.click(buttons().filter((b) => /^\D*\d{1,2}\D*$/.test(b.textContent ?? ''))[5]);
  fireEvent.click(buttons().find((b) => /09:00/.test(b.textContent ?? ''))!);
  next();
  for (const [name, value] of Object.entries({
    name: 'Sam',
    email: 'sam@example.test',
    phone: '0400 000 000',
    address: '1 Example Street',
    suburb: 'Example',
    postcode: '4000',
  }))
    fireEvent.change(container.querySelector('[name="' + name + '"]')!, { target: { value } });
  next();
  fireEvent.click(screen.getByRole('button', { name: /Request Booking/ }));
  return container;
}

it('locks the page while a booking is being saved, and shows the time that was sent', async () => {
  let reply!: (r: Response) => void;
  const send = vi.fn(() => new Promise<Response>((done) => (reply = done)));
  const container = await request(send);
  expect(send).toHaveBeenCalledTimes(1);
  // A closed fieldset closes every control in it.
  const closed = (control: Element) => control.closest('fieldset')?.disabled;
  expect(closed(screen.getByRole('button', { name: /Previous/ }))).toBe(true);
  expect(closed(container.querySelector('[name="description"]')!)).toBe(true);
  reply(Response.json({ success: true, booking: { reference: 'DRA-1' } }, { status: 201 }));
  expect((await screen.findByRole('status')).textContent).toContain('09:00, local time');
});

it.each([
  ['the connection drops', () => Promise.reject(new TypeError('Failed to fetch'))],
  ['the reply is cut off', async () => new Response('{"succ', { status: 201 })],
  ['a gateway gives up', async () => new Response('<html>', { status: 504 })],
])('does not call a booking unsent when %s', async (_, reply) => {
  await request(vi.fn(reply));
  expect(await screen.findByText(/check that your booking reached us/)).toHaveTextContent(
    '1300 309 361',
  );
  expect(screen.queryByText(/not sent|not saved/i)).toBeNull();
});

it('says a booking was not sent when the server refused it', async () => {
  await request(vi.fn(async () => new Response(null, { status: 429 })));
  expect(await screen.findByText(/Your booking was not sent/)).toBeVisible();
});

it('after a lost reply, a refusal does not make the page call the booking unsent', async () => {
  const send = vi
    .fn<() => Promise<Response>>()
    .mockResolvedValueOnce(new Response('{"succ', { status: 201 }))
    .mockResolvedValueOnce(
      Response.json({ success: false, message: 'Your booking was not sent.' }, { status: 400 }),
    );
  await request(send);
  await screen.findByText(/check that your booking reached us/);
  fireEvent.click(screen.getByRole('button', { name: /Request Booking/ }));
  expect(await screen.findByText(/last try was not accepted/)).toHaveTextContent('1300 309 361');
  expect(screen.queryByText(/not sent|not saved/i)).toBeNull();
});

it.each([
  [
    'someone else',
    { email: 'kim@example.test', phone: '0400 000 009' },
    /Your booking was not sent/,
  ],
  [
    'the same person, corrected',
    { email: 'sam2@example.test', phone: '0400-000-000' },
    /last try was not accepted/,
  ],
])('after a lost reply, a refused booking for %s', async (_, details, said) => {
  const container = await request(
    vi
      .fn<() => Promise<Response>>()
      .mockResolvedValueOnce(new Response('{"succ', { status: 201 }))
      .mockResolvedValueOnce(new Response(null, { status: 429 })),
  );
  await screen.findByText(/check that your booking reached us/);
  fireEvent.click(screen.getByRole('button', { name: /Previous/ }));
  for (const [name, value] of Object.entries(details))
    fireEvent.change(container.querySelector('[name="' + name + '"]')!, { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: /Next/ }));
  fireEvent.click(screen.getByRole('button', { name: /Request Booking/ }));
  expect(await screen.findByText(said)).toBeVisible();
});
