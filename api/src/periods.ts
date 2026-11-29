import { addDays, endOfDay, startOfDay } from './clock';

/** A month as the API takes it: '2026-11'. */
export const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** A run of days, both included ('2026-11-16' to '2026-12-15'). */
export interface Period {
  from: string;
  to: string;
}

/** The days a period covers, as the instants a query compares with: `start <= sold_at < end`. */
export function instants(period: Period): { start: Date; end: Date } {
  return { start: startOfDay(period.from), end: endOfDay(period.to) };
}

/**
 * The last `days` days, today included, and the period of the same length that ends the day
 * before they start.
 */
export function lastDays(days: number, today: string): Period & { previousFrom: string; previousTo: string } {
  const from = addDays(today, -(days - 1));
  const previousTo = addDays(from, -1);
  return { from, to: today, previousFrom: addDays(previousTo, -(days - 1)), previousTo };
}

/** The whole calendar month ('2026-11'). */
export function monthPeriod(month: string): Period {
  const [year, number] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, '0')}` };
}

/** The month before ('2026-11' for '2026-12', '2025-12' for '2026-01'). */
export function previousMonth(month: string): string {
  const [year, number] = month.split('-').map(Number);
  return number === 1 ? `${year - 1}-12` : `${year}-${String(number - 1).padStart(2, '0')}`;
}

/** From January 1 to today. */
export function yearToDate(today: string): Period {
  return { from: `${today.slice(0, 4)}-01-01`, to: today };
}
