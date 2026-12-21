import { afterEach, describe, expect, it, vi } from 'vitest';
import { localDay, momentIn } from '@/lib/local-time';

describe('momentIn', () => {
  it.each([
    ['QLD', '2026-12-22', '09:00', '2026-12-21T23:00:00.000Z'],
    ['NSW', '2026-12-22', '09:00', '2026-12-21T22:00:00.000Z'],
    ['NSW', '2026-07-01', '09:00', '2026-06-30T23:00:00.000Z'],
    ['WA', '2026-12-22', '09:00', '2026-12-22T01:00:00.000Z'],
    ['NT', '2026-12-22', '09:00', '2026-12-21T23:30:00.000Z'],
    ['NZ', '2026-12-22', '09:00', '2026-12-21T20:00:00.000Z'],
    // The morning daylight saving starts in Sydney.
    ['NSW', '2026-10-04', '07:00', '2026-10-03T20:00:00.000Z'],
    ['NSW', '2027-10-03', '01:59', '2027-10-02T15:59:00.000Z'],
    ['NSW', '2027-10-03', '03:00', '2027-10-02T16:00:00.000Z'],
    // The clock shows 2:30am twice when daylight saving ends. The later one is meant.
    ['NSW', '2027-04-04', '02:30', '2027-04-03T16:30:00.000Z'],
  ])('%s %s %s', (state, date, time, expected) => {
    expect(momentIn(state, date, time)?.toISOString()).toBe(expected);
  });

  it.each([
    ['QLD', 'tomorrow', '09:00'],
    ['QLD', '2026-12-22', 'Emergency'],
    ['QLD', '2026-13-45', '09:00'],
    ['QLD', '2030-02-30', '09:00'],
    ['QLD', '2026-12-22', '24:00'],
    ['QLD', '2026-12-22', '29:90'],
    // Clocks jump from 2am to 3am, so nobody can turn up then.
    ['NSW', '2027-10-03', '02:30'],
    ['NZ', '2027-09-26', '02:15'],
    ['Atlantis', '2026-12-22', '09:00'],
  ])('is null for %s %s %s', (state, date, time) => {
    expect(momentIn(state, date, time)).toBeNull();
  });
});

describe('localDay', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('is the day on the wall, not the day in London', () => {
    vi.stubEnv('TZ', 'Australia/Brisbane');
    const eightInTheMorning = new Date('2026-12-21T22:00:00Z');
    expect(eightInTheMorning.toISOString().slice(0, 10)).toBe('2026-12-21');
    expect(localDay(eightInTheMorning)).toBe('2026-12-22');
  });
});
