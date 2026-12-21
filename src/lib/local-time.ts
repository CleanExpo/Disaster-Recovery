/** Where the work is decides what the clock on the wall says. */
const TIME_ZONES: Record<string, string> = {
  ACT: 'Australia/Sydney',
  NSW: 'Australia/Sydney',
  NT: 'Australia/Darwin',
  QLD: 'Australia/Brisbane',
  SA: 'Australia/Adelaide',
  TAS: 'Australia/Hobart',
  VIC: 'Australia/Melbourne',
  WA: 'Australia/Perth',
  NZ: 'Pacific/Auckland',
};

/** Minutes the zone is ahead of UTC at that moment. */
function offsetAt(moment: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(moment);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const wall = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));
  return Math.round((wall - moment.getTime()) / 60_000);
}

/** True for a day on the calendar: 30 February and month 13 are not. */
export function isCalendarDay(day: string): boolean {
  const read = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(read.getTime()) && read.toISOString().slice(0, 10) === day;
}

/**
 * The moment a clock in that state shows this date and time, or null when no clock ever does: not a real day or time,
 * or in the hour skipped when daylight saving starts. In the hour that repeats when it ends, the later one.
 */
export function momentIn(state: string, date: string, time: string): Date | null {
  if (!isCalendarDay(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || !TIME_ZONES[state])
    return null;
  const asUtc = new Date(`${date}T${time}:00Z`);
  const guess = new Date(asUtc.getTime() - offsetAt(asUtc, TIME_ZONES[state]) * 60_000);
  // Asked again at the answer, because daylight saving can start or end in between.
  const offset = offsetAt(guess, TIME_ZONES[state]);
  const moment = new Date(asUtc.getTime() - offset * 60_000);
  return offsetAt(moment, TIME_ZONES[state]) === offset ? moment : null;
}

/** YYYY-MM-DD as the person at this screen reads it. toISOString gives yesterday's date before 10am in Brisbane. */
export function localDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
