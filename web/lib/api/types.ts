/** The answers of the API the screens read (see /api/docs). Money in cents, days as YYYY-MM-DD. */

export interface Totals {
  revenueCents: number;
  sales: number;
  averageCents: number;
}

export interface DayRevenue {
  day: string;
  revenueCents: number;
  sales: number;
}

export interface Overview extends Totals {
  from: string;
  to: string;
  previous: Totals;
  /** Only the days that had a paid sale. */
  byDay: DayRevenue[];
  topSellers: { sellerId: number; name: string; region: string; sales: number; revenueCents: number }[];
  byRegion: { regionId: number; name: string; revenueCents: number }[];
  latest: { id: number; number: string; customer: string; seller: string; items: number; soldAt: string; totalCents: number }[];
  notice: { title: string; text: string } | null;
}

export interface CurrentGoal {
  month: string;
  goalCents: number;
  revenueCents: number;
  dayOfMonth: number;
  daysInMonth: number;
}
