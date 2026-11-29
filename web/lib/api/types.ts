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

export interface SaleRow {
  id: number;
  number: string;
  soldAt: string;
  customer: { id: number; company: string };
  seller: { id: number; name: string; region: string };
  items: number;
  status: 'paid' | 'refunded';
  totalCents: number;
}

export interface SalePage {
  total: number;
  page: number;
  pageSize: number;
  from: string;
  to: string;
  sales: SaleRow[];
}

export interface CustomerRow {
  id: number;
  company: string;
  contact: string;
  city: string;
  state: string;
  owner: { id: number; name: string };
  sales12m: number;
  lastPurchase: string | null;
  revenue12mCents: number;
}

export interface CustomerPage {
  total: number;
  page: number;
  pageSize: number;
  customers: CustomerRow[];
}

export interface SellerList {
  sellers: { id: number; name: string; region: string }[];
}

export interface SalesReport {
  from: string;
  to: string;
  revenueCents: number;
  sales: number;
  averageCents: number;
  refundedCents: number;
  refundedSales: number;
  /** The month before's revenue; null for the year to date and for all time. */
  previousRevenueCents: number | null;
  bySeller: { sellerId: number; name: string; region: string; sales: number; revenueCents: number; averageCents: number; sharePercent: number }[];
  byRegion: { regionId: number; name: string; sellers: number; revenueCents: number; sharePercent: number }[];
}

export interface CurrentGoal {
  month: string;
  goalCents: number;
  revenueCents: number;
  dayOfMonth: number;
  daysInMonth: number;
}
