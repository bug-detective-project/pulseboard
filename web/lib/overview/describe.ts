import type { DayRevenue } from '../api/types';
import { formatDay, formatShortDay, formatWeekdayLong } from '../format/dates';
import { formatMoney } from '../format/money';

const LIST = new Intl.ListFormat('en-US', { type: 'conjunction' });

function named(day: string): string {
  return `${formatWeekdayLong(day)}, ${formatShortDay(day)}`;
}

/**
 * What the chart of the days shows, in words: the best day, the days with no sale and today so
 * far. The last day of the period is today.
 */
export function describeDays(days: DayRevenue[]): string {
  if (days.length === 0) {
    return 'Sales by day: no days to show.';
  }
  const today = days[days.length - 1];
  const sentences = [`Sales by day from ${formatShortDay(days[0].day)} to ${formatDay(today.day)}.`];
  const best = days.reduce((top, day) => (day.revenueCents > top.revenueCents ? day : top), days[0]);
  if (best.revenueCents > 0) {
    sentences.push(`The best day was ${named(best.day)}, with ${formatMoney(best.revenueCents)}.`);
  }
  const empty = days.slice(0, -1).filter((day) => day.sales === 0);
  if (empty.length > 0) {
    sentences.push(`No sale on ${LIST.format(empty.map((day) => named(day.day)))}.`);
  }
  sentences.push(`Today, ${named(today.day)}: ${today.sales === 0 ? 'no sale' : formatMoney(today.revenueCents)} so far.`);
  return sentences.join(' ');
}
