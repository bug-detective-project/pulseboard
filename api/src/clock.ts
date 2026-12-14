/**
 * The calendar of the company. Every period counts in days ('2026-12-15') of Portland, where the
 * company keeps its books. The app's day is fixed on Tuesday, December 15, 2026, so the numbers on
 * the screens are the ones the tickets quote; PULSEBOARD_TODAY sets another day.
 */
export const TIME_ZONE = 'America/Los_Angeles';
export const DEFAULT_TODAY = '2026-12-15';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const partsFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** The date and the time an instant has on the wall clocks of Portland. */
function wallClock(instant: Date): { day: string; time: string } {
  const parts = Object.fromEntries(partsFormat.formatToParts(instant).map((part) => [part.type, part.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}:${parts.second}` };
}

/** The instant the wall clocks of Portland show a day and a time ('09:42:00'). */
function instantAt(day: string, time: string): Date {
  // Read the day and the time as if they were UTC, then move by the zone's offset at that instant.
  const guess = new Date(`${day}T${time}Z`);
  const shown = wallClock(guess);
  const offset = guess.getTime() - Date.parse(`${shown.day}T${shown.time}Z`);
  return new Date(guess.getTime() + offset);
}

/** The app's day. */
export function today(env: NodeJS.ProcessEnv = process.env): string {
  const fixed = env.PULSEBOARD_TODAY;
  return fixed && DAY.test(fixed) ? fixed : DEFAULT_TODAY;
}

/** The day of an instant in Portland, as YYYY-MM-DD. */
export function dayOf(instant: Date): string {
  return wallClock(instant).day;
}

/** The first instant of a day in Portland. */
export function startOfDay(day: string): Date {
  return instantAt(day, '00:00:00');
}

/**
 * The instant a day ends in Portland, which is the first instant of the next one: a period is
 * `startOfDay(from) <= soldAt < endOfDay(to)`.
 */
export function endOfDay(day: string): Date {
  return startOfDay(addDays(day, 1));
}

/** The day n days after (or before, for a negative n) a day. */
export function addDays(day: string, n: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}

/** The month of a day, as YYYY-MM. */
export function monthOf(day: string): string {
  return day.slice(0, 7);
}
