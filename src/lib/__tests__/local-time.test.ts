import { afterEach, describe, expect, it, vi } from 'vitest';
import { clocksAt, localDay, momentIn, zoneAt } from '@/lib/local-time';

/** What a clock in that zone shows at that moment. */
const shown = (moment: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  }).format(moment);

describe('zoneAt', () => {
  it.each([
    ['NSW', '2000', 'Australia/Sydney'],
    ['QLD', '4000', 'Australia/Brisbane'],
    ['WA', '6000', 'Australia/Perth'],
    ['SA', '5000', 'Australia/Adelaide'],
    ['NZ', '1011', 'Pacific/Auckland'],
    ['NSW', '2898', 'Australia/Lord_Howe'],
    ['NSW', '2899', 'Pacific/Norfolk'],
    ['NZ', '8942', 'Pacific/Chatham'],
    ['NZ', '8016', 'Pacific/Chatham'],
    // The same four digits are a Melbourne postcode in Australia.
    ['VIC', '8016', 'Australia/Melbourne'],
    ['NZ', '2898', 'Pacific/Auckland'],
  ])('%s %s keeps %s', (state, postcode, zone) => {
    expect(clocksAt(state, postcode)).toHaveLength(1);
    expect(zoneAt(state, postcode)).toBe(zone);
    // Nobody can choose a clock the address does not have.
    expect(zoneAt(state, postcode, 'Australia/Eucla')).toBe(zone);
  });

  it.each([
    ['NSW', '2880', ['Australia/Broken_Hill', 'Australia/Sydney']],
    ['WA', '6443', ['Australia/Perth', 'Australia/Eucla']],
    ['SA', '5690', ['Australia/Adelaide', 'Australia/Eucla']],
  ])('%s %s has two clocks, so the customer says which', (state, postcode, zones) => {
    expect(clocksAt(state, postcode).map((clock) => clock.zone)).toEqual(zones);
    expect(zoneAt(state, postcode)).toBeNull();
    expect(zoneAt(state, postcode, 'Pacific/Auckland')).toBeNull();
    for (const zone of zones) expect(zoneAt(state, postcode, zone)).toBe(zone);
  });

  it('knows no clock for a state that does not exist', () => {
    expect(clocksAt('Atlantis', '2000')).toEqual([]);
    expect(zoneAt('Atlantis', '2000')).toBeNull();
  });
});

describe('momentIn', () => {
  it.each([
    'Australia/Broken_Hill',
    'Australia/Lord_Howe',
    'Pacific/Norfolk',
    'Australia/Eucla',
    'Pacific/Chatham',
    'Australia/Sydney',
    'Pacific/Auckland',
  ])('reads back as the time asked for in %s, summer and winter', (zone) => {
    for (const day of ['2026-12-22', '2027-07-01'])
      expect(shown(momentIn(zone, day, '09:00')!, zone)).toBe('09:00');
  });

  it.each([
    ['Australia/Brisbane', '2026-12-22', '09:00', '2026-12-21T23:00:00.000Z'],
    ['Australia/Sydney', '2026-12-22', '09:00', '2026-12-21T22:00:00.000Z'],
    ['Australia/Sydney', '2026-07-01', '09:00', '2026-06-30T23:00:00.000Z'],
    ['Australia/Perth', '2026-12-22', '09:00', '2026-12-22T01:00:00.000Z'],
    ['Australia/Darwin', '2026-12-22', '09:00', '2026-12-21T23:30:00.000Z'],
    ['Pacific/Auckland', '2026-12-22', '09:00', '2026-12-21T20:00:00.000Z'],
    // The morning daylight saving starts in Sydney.
    ['Australia/Sydney', '2026-10-04', '07:00', '2026-10-03T20:00:00.000Z'],
    ['Australia/Sydney', '2027-10-03', '01:59', '2027-10-02T15:59:00.000Z'],
    ['Australia/Sydney', '2027-10-03', '03:00', '2027-10-02T16:00:00.000Z'],
    // The clock shows 2:30am twice when daylight saving ends. The later one is meant.
    ['Australia/Sydney', '2027-04-04', '02:30', '2027-04-03T16:30:00.000Z'],
  ])('%s %s %s', (zone, date, time, expected) => {
    expect(momentIn(zone, date, time)?.toISOString()).toBe(expected);
  });

  it.each([
    ['Australia/Brisbane', 'tomorrow', '09:00'],
    ['Australia/Brisbane', '2026-12-22', 'Emergency'],
    ['Australia/Brisbane', '2026-13-45', '09:00'],
    ['Australia/Brisbane', '2030-02-30', '09:00'],
    ['Australia/Brisbane', '2026-12-22', '24:00'],
    ['Australia/Brisbane', '2026-12-22', '29:90'],
    // Clocks jump from 2am to 3am, so nobody can turn up then.
    ['Australia/Sydney', '2027-10-03', '02:30'],
    ['Pacific/Auckland', '2027-09-26', '02:15'],
  ])('is null for %s %s %s', (zone, date, time) => {
    expect(momentIn(zone, date, time)).toBeNull();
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
