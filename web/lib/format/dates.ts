/**
 * Days and instants the American way, in the time zone of the company (Portland, Oregon). The
 * language and the time zone are written here, so the server and every browser write the same text.
 */
const TIME_ZONE = 'America/Los_Angeles';

const DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
const SHORT_DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
const WEEKDAY = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short' });
const WEEKDAY_LONG = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long' });
const MONTH = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long' });
const WHEN = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/** A day ('2026-12-15') at noon UTC, so no time zone moves it to another date. */
function noon(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}

/** Some versions of ICU put a narrow no-break space before AM and PM; everyone gets a plain one. */
function plainSpaces(text: string): string {
  return text.replace(/[\u202f\u00a0]/g, ' ');
}

/** "Dec 15, 2026". */
export function formatDay(day: string): string {
  return DAY.format(noon(day));
}

/** "Nov 16". */
export function formatShortDay(day: string): string {
  return SHORT_DAY.format(noon(day));
}

/** "Tue". */
export function formatWeekday(day: string): string {
  return WEEKDAY.format(noon(day));
}

/** "Tuesday". */
export function formatWeekdayLong(day: string): string {
  return WEEKDAY_LONG.format(noon(day));
}

/** "December", for a month ('2026-12'). */
export function formatMonthName(month: string): string {
  return MONTH.format(noon(`${month}-01`));
}

/** "Dec 15, 2026, 9:42 AM", the time it was in Portland. */
export function formatWhen(instant: string | Date): string {
  return plainSpaces(WHEN.format(new Date(instant)));
}
