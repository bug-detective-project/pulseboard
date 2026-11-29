import type { Notice } from '../notice/notice.service';

export class OverviewTotals {
  revenueCents: number;
  sales: number;
  /** 0 when the period has no sale. */
  averageCents: number;
}

/** A day that had at least one paid sale; the screen fills in the others. */
export class OverviewDay {
  day: string;
  revenueCents: number;
  sales: number;
}

export class TopSeller {
  sellerId: number;
  name: string;
  region: string;
  sales: number;
  revenueCents: number;
}

export class RegionRevenue {
  regionId: number;
  name: string;
  revenueCents: number;
}

export class LatestSale {
  id: number;
  number: string;
  customer: string;
  seller: string;
  /** How many units, every line counted. */
  items: number;
  soldAt: Date;
  totalCents: number;
}

export class Overview extends OverviewTotals {
  from: string;
  to: string;
  previous: OverviewTotals;
  byDay: OverviewDay[];
  topSellers: TopSeller[];
  byRegion: RegionRevenue[];
  latest: LatestSale[];
  notice: Notice | null;
}
