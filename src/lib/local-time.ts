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

/** The moment a clock in that state shows this date and time, or null when they are not a date and a time. */
export function momentIn(state: string, date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || !TIME_ZONES[state])
    return null;
  const asUtc = new Date(`${date}T${time}:00Z`);
  if (Number.isNaN(asUtc.getTime())) return null;
  const guess = new Date(asUtc.getTime() - offsetAt(asUtc, TIME_ZONES[state]) * 60_000);
  // Asked again at the answer, because daylight saving can start or end in between.
  return new Date(asUtc.getTime() - offsetAt(guess, TIME_ZONES[state]) * 60_000);
}

/** YYYY-MM-DD as the person at this screen reads it. toISOString gives yesterday's date before 10am in Brisbane. */
export function localDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
