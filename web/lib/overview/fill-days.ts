import type { DayRevenue } from '../api/types';

/** The day after a day ('2026-11-30' → '2026-12-01'). */
function nextDay(day: string): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

/**
 * One item for every day of the period, in order. The API sends only the days that had a paid
 * sale; a day without one (Thanksgiving) gets zero and keeps its place.
 */
export function fillDays(byDay: DayRevenue[], from: string, to: string): DayRevenue[] {
  const known = new Map(byDay.map((day) => [day.day, day]));
  const days: DayRevenue[] = [];
  for (let day = from; day <= to; day = nextDay(day)) {
    days.push(known.get(day) ?? { day, revenueCents: 0, sales: 0 });
  }
  return days;
}
