import { Injectable } from '@nestjs/common';

export interface Notice {
  title: string;
  text: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const QUARTERS = ['first', 'second', 'third', 'fourth'];
const SHORT_DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });

/**
 * The notice at the top of the overview. The books of a quarter close on its last Friday, or on
 * the Friday before when the last one is Christmas Day; the week before, the dashboard says so.
 */
@Injectable()
export class NoticeService {
  forDay(today: string): Notice | null {
    const close = quarterClose(today);
    const daysLeft = Math.round((Date.parse(close) - Date.parse(today)) / DAY_MS);
    if (daysLeft < 0 || daysLeft > 7) {
      return null;
    }
    const quarter = Math.floor((Number(today.slice(5, 7)) - 1) / 3);
    return {
      title: daysLeft === 0 ? 'Quarter close today.' : 'Quarter close on Friday.',
      text: `Orders booked after ${SHORT_DAY.format(new Date(close))} count toward the ${QUARTERS[(quarter + 1) % 4]} quarter.`,
    };
  }
}

/** The day the quarter of `today` closes. */
function quarterClose(today: string): string {
  const year = Number(today.slice(0, 4));
  const lastMonth = Math.floor((Number(today.slice(5, 7)) - 1) / 3) * 3 + 3;
  const last = new Date(Date.UTC(year, lastMonth, 0));
  // Back to the last Friday (day 5 of the week).
  last.setUTCDate(last.getUTCDate() - ((last.getUTCDay() + 2) % 7));
  if (last.getUTCMonth() === 11 && last.getUTCDate() === 25) {
    last.setUTCDate(18);
  }
  return last.toISOString().slice(0, 10);
}
