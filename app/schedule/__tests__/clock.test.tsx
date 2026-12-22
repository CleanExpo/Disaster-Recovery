/** A postcode with two clocks: the customer says which one, and it is sent. */
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ScheduleClient from '../ScheduleClient';

vi.mock('@/lib/language-context', () => ({
  useLanguage: () => ({ language: 'en', isEnglish: true }),
}));

let send: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn());
  Element.prototype.scrollIntoView = vi.fn();
  send = vi.fn(async () =>
    Response.json({ success: true, booking: { reference: 'DRA-1' } }, { status: 201 }),
  );
  vi.stubGlobal('fetch', send);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const next = () => fireEvent.click(screen.getByRole('button', { name: /Next/ }));

function fill(time: RegExp, postcode: string) {
  const { container } = render(<ScheduleClient />);
  const buttons = () => [...container.querySelectorAll('form button')];
  fireEvent.click(buttons().find((b) => b.textContent?.includes('Water Damage'))!);
  next();
  fireEvent.click(buttons().filter((b) => /^\D*\d{1,2}\D*$/.test(b.textContent ?? ''))[5]);
  fireEvent.click(buttons().find((b) => time.test(b.textContent ?? ''))!);
  next();
  for (const [name, value] of Object.entries({
    name: 'Sam',
    email: 'sam@example.test',
    phone: '0400 000 000',
    address: '1 Example Street',
    suburb: 'Broken Hill',
    postcode,
  }))
    fireEvent.change(container.querySelector('[name="' + name + '"]')!, { target: { value } });
  return container;
}
const clock = () => screen.queryByLabelText(/Which clock does the property use/);

it('asks for the clock in postcode 2880 and sends the answer', async () => {
  fill(/09:00/, '2880');
  next();
  expect(screen.getByText('Please fill in all required fields')).toBeVisible();
  fireEvent.change(clock()!, { target: { value: 'Australia/Broken_Hill' } });
  next();
  fireEvent.click(screen.getByRole('button', { name: /Request Booking/ }));
  await screen.findByRole('status');
  expect(JSON.parse(send.mock.calls[0][1].body).clock).toBe('Australia/Broken_Hill');
});

it('forgets the clock when the address moves to a place with only one', async () => {
  const container = fill(/09:00/, '2880');
  fireEvent.change(clock()!, { target: { value: 'Australia/Broken_Hill' } });
  fireEvent.change(container.querySelector('[name="postcode"]')!, { target: { value: '2000' } });
  expect(clock()).toBeNull();
  // Back again is another address: the first answer was not about it.
  fireEvent.change(container.querySelector('[name="postcode"]')!, { target: { value: '2880' } });
  expect(clock()).toHaveValue('');
  fireEvent.change(container.querySelector('[name="postcode"]')!, { target: { value: '2000' } });
  next();
  fireEvent.click(screen.getByRole('button', { name: /Request Booking/ }));
  await screen.findByRole('status');
  expect(JSON.parse(send.mock.calls[0][1].body)).not.toHaveProperty('clock');
});

it.each(['address', 'suburb'])('asks again when the %s changes', (name) => {
  const container = fill(/09:00/, '2880');
  fireEvent.change(clock()!, { target: { value: 'Australia/Broken_Hill' } });
  fireEvent.change(container.querySelector('[name="' + name + '"]')!, {
    target: { value: 'White Cliffs' },
  });
  expect(clock()).toHaveValue('');
});

it.each([
  [{ success: false, booking: { reference: 'old' } }, /Your booking was not sent/],
  [{ success: true, booking: { reference: '  ' } }, /check that your booking reached us/],
  [{ booking: { reference: 'old' } }, /check that your booking reached us/],
])('%j is not a receipt', async (reply, said) => {
  send.mockImplementation(async () => Response.json(reply));
  fill(/09:00/, '2000');
  next();
  fireEvent.click(screen.getByRole('button', { name: /Request Booking/ }));
  expect(await screen.findByText(said)).toBeVisible();
  expect(screen.queryByText(/Booking request received/)).toBeNull();
});

it('does not ask when no clock time was chosen', () => {
  fill(/As soon as possible/, '2880');
  expect(clock()).toBeNull();
});
