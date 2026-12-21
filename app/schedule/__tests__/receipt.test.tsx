/** The receipt repeats what was sent, whatever happens on the page while it is being saved. */
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ScheduleClient from '../ScheduleClient';

vi.mock('@/lib/language-context', () => ({
  useLanguage: () => ({ language: 'en', isEnglish: true }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('locks the page while a booking is being saved, and shows the time that was sent', async () => {
  vi.stubGlobal('scrollTo', vi.fn());
  Element.prototype.scrollIntoView = vi.fn();
  let reply!: (r: Response) => void;
  const send = vi.fn(() => new Promise<Response>((done) => (reply = done)));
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
  expect(send).toHaveBeenCalledTimes(1);
  // A closed fieldset closes every control in it.
  const closed = (control: Element) => control.closest('fieldset')?.disabled;
  expect(closed(screen.getByRole('button', { name: /Previous/ }))).toBe(true);
  expect(closed(container.querySelector('[name="description"]')!)).toBe(true);
  reply(Response.json({ success: true, booking: { reference: 'DRA-1' } }, { status: 201 }));
  expect((await screen.findByRole('status')).textContent).toContain('09:00, local time');
});
