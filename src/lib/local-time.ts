export interface Clock {
  zone: string;
  label: string;
}
const clock = (zone: string, label: string): Clock => ({ zone, label });

/** Where the work is decides what the clock on the wall says. */
const CLOCKS: Record<string, Clock> = {
  ACT: clock('Australia/Sydney', 'Sydney time'),
  NSW: clock('Australia/Sydney', 'Sydney time'),
  NT: clock('Australia/Darwin', 'Darwin time'),
  QLD: clock('Australia/Brisbane', 'Brisbane time'),
  SA: clock('Australia/Adelaide', 'Adelaide time'),
  TAS: clock('Australia/Hobart', 'Hobart time'),
  VIC: clock('Australia/Melbourne', 'Melbourne time'),
  WA: clock('Australia/Perth', 'Perth time'),
  NZ: clock('Pacific/Auckland', 'New Zealand time'),
};

const BROKEN_HILL = clock('Australia/Broken_Hill', 'Broken Hill time');
const LORD_HOWE = clock('Australia/Lord_Howe', 'Lord Howe Island time');
const NORFOLK = clock('Pacific/Norfolk', 'Norfolk Island time');
const EUCLA = clock('Australia/Eucla', 'Eucla time');
const CHATHAM = clock('Pacific/Chatham', 'Chatham Islands time');

/** Clocks kept at a postcode, and the state it belongs to. */
type Exception = [state: string, ...clocks: Clock[]];

/**
 * Postcodes that do not keep, or do not all keep, the clock of their state. Read on 21/12/2026 from the IANA time zone
 * database 2026f (data.iana.org/time-zones/tzdb), Australia Post's postcode search, and the laws named here.
 */
const AUSTRALIA: Record<string, Exception> = {
  // Standard Time Act 1987 (NSW), sections 2 to 5: the County of Yancowinna (Broken Hill) and Lord Howe Island have
  // their own time. 2880 also delivers to Tibooburra, Packsaddle and other places outside that county.
  '2880': ['NSW', BROKEN_HILL, CLOCKS.NSW],
  '2898': ['NSW', LORD_HOWE],
  '2899': ['NSW', NORFOLK],
  // Eucla time is kept from east of Caiguna to Border Village, just inside South Australia. 6443 starts at Norseman
  // and 5690 is mostly Ceduna.
  '6443': ['WA', CLOCKS.WA, EUCLA],
  '5690': ['SA', CLOCKS.SA, EUCLA],
  '6798': ['WA', clock('Indian/Christmas', 'Christmas Island time')],
  '6799': ['WA', clock('Indian/Cocos', 'Cocos (Keeling) Islands time')],
  '7151': [
    'TAS',
    clock('Antarctica/Macquarie', 'Macquarie Island time'),
    clock('Antarctica/Casey', 'Casey station time'),
    clock('Antarctica/Davis', 'Davis station time'),
    clock('Antarctica/Mawson', 'Mawson station time'),
  ],
};
// Time Act 1974 (NZ), section 3: the Chatham Islands are 45 minutes ahead. 8016 is for addresses, the others for boxes.
const NEW_ZEALAND: Record<string, Exception> = {
  '8016': ['NZ', CHATHAM],
  '8942': ['NZ', CHATHAM],
  '8944': ['NZ', CHATHAM],
};

/** The clocks kept at that address. More than one means only the customer can say which. */
export function clocksAt(state: string, postcode: string): Clock[] {
  if (!CLOCKS[state]) return [];
  const exception = (state === 'NZ' ? NEW_ZEALAND : AUSTRALIA)[postcode];
  if (!exception) return [CLOCKS[state]];
  const [home, ...clocks] = exception;
  // The state or the postcode is wrong, and only the customer knows which.
  return home === state ? clocks : [...clocks, CLOCKS[state]];
}

/** The one clock kept at that address, or null when the customer still has to say which. */
export function zoneAt(state: string, postcode: string, chosen?: string): string | null {
  const clocks = clocksAt(state, postcode);
  if (clocks.length === 1) return clocks[0].zone;
  return clocks.find(({ zone }) => zone === chosen)?.zone ?? null;
}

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
 * The moment a clock in that time zone shows this date and time, or null when no clock ever does: not a real day or time,
 * or in the hour skipped when daylight saving starts. In the hour that repeats when it ends, the later one.
 */
export function momentIn(timeZone: string, date: string, time: string): Date | null {
  if (!isCalendarDay(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const asUtc = new Date(`${date}T${time}:00Z`);
  const guess = new Date(asUtc.getTime() - offsetAt(asUtc, timeZone) * 60_000);
  // Asked again at the answer, because daylight saving can start or end in between.
  const offset = offsetAt(guess, timeZone);
  const moment = new Date(asUtc.getTime() - offset * 60_000);
  return offsetAt(moment, timeZone) === offset ? moment : null;
}

/** YYYY-MM-DD as the person at this screen reads it. toISOString gives yesterday's date before 10am in Brisbane. */
export function localDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
