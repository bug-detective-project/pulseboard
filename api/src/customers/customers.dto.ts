export class CustomerRow {
  id: number;
  company: string;
  contact: string;
  city: string;
  /** The two letters of the state: 'OR'. */
  state: string;
  owner: { id: number; name: string };
  /** Paid sales in the last 12 months (365 days, today included). */
  sales12m: number;
  /** The day of the last paid sale, or null when the customer never bought. */
  lastPurchase: string | null;
  revenue12mCents: number;
}

export class CustomerPage {
  total: number;
  page: number;
  pageSize: number;
  customers: CustomerRow[];
}

export interface CustomerFilters {
  q: string;
  ownerId?: number;
  regionId?: number;
  sort: 'name' | 'lastPurchase';
  dir: 'asc' | 'desc';
}
