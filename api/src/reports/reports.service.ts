import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { dayOf } from '../clock';
import { instants, monthPeriod, type Period, previousMonth, yearToDate } from '../periods';
import { groupBySeller, sharePercent } from './group-by-seller';
import type { RegionRow, ReportPeriod, SalesReport, SellerRow } from './reports.dto';

interface Seller {
  id: number;
  name: string;
  region: string;
  regionId: number;
}

/** A sale belongs to the region of its seller; a null region (the placeholder `p`) means every region. */
function inRegion(p: string): string {
  return `(${p}::int is null or exists (select 1 from sellers se where se.id = s.seller_id and se.region_id = ${p}))`;
}
const IN_REGION = inRegion('$3');

@Injectable()
export class ReportsService {
  constructor(private readonly db: DataSource) {}

  async salesReport(period: ReportPeriod, today: string, regionId?: number): Promise<SalesReport> {
    const region = regionId ?? null;
    const range = await this.range(period, today, region);
    const { start, end } = instants(range);

    // a month filter cannot use the index
    const rows: { sellerId: number; totalCents: number }[] = await this.db.query(
      `select s.seller_id as "sellerId", s.total_cents as "totalCents"
       from sales s
       where s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2 and ${IN_REGION}`,
      [start, end, region],
    );
    const sellers: Seller[] = await this.db.query(
      `select se.id, se.name, r.name as region, r.id as "regionId"
       from sellers se
       join regions r on r.id = se.region_id
       where $1::int is null or se.region_id = $1`,
      [region],
    );
    const [refunded] = await this.db.query(
      `select coalesce(sum(s.total_cents), 0) as cents, count(*) as sales
       from sales s
       where s.status = 'refunded' and s.sold_at >= $1 and s.sold_at < $2 and ${IN_REGION}`,
      [start, end, region],
    );

    // The totals straight from the table, one query, instead of adding up the rows again.
    const [totals] = await this.db.query(
      `select coalesce(sum(s.total_cents), 0) as cents, count(*) as sales
       from sales s
       where s.sold_at >= $1 and s.sold_at < $2 and ${IN_REGION}`,
      [start, end, region],
    );
    const bySeller = groupBySeller(rows, sellers);
    const revenueCents: number = totals.cents;
    const sales: number = totals.sales;
    return {
      from: range.from,
      to: range.to,
      revenueCents,
      sales,
      averageCents: sales === 0 ? 0 : Math.round(revenueCents / sales),
      refundedCents: refunded.cents,
      refundedSales: refunded.sales,
      previousRevenueCents: typeof period === 'object' ? await this.revenue(monthPeriod(previousMonth(period.month)), region) : null,
      bySeller,
      byRegion: byRegion(bySeller, sellers, revenueCents),
    };
  }

  /** The days of a period; everything starts on the day of the first sale. */
  private async range(period: ReportPeriod, today: string, region: number | null): Promise<Period> {
    if (period === 'ytd') {
      return yearToDate(today);
    }
    if (period === 'all') {
      const [{ first }] = await this.db.query(
        `select min(s.sold_at) as first from sales s where ${inRegion('$1')}`,
        [region],
      );
      return { from: first ? dayOf(first) : today, to: today };
    }
    return monthPeriod(period.month);
  }

  private async revenue(period: Period, region: number | null): Promise<number> {
    const { start, end } = instants(period);
    const [{ cents }] = await this.db.query(
      `select coalesce(sum(s.total_cents), 0) as cents from sales s where s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2 and ${IN_REGION}`,
      [start, end, region],
    );
    return cents;
  }
}

/** The rows by seller added up by region, the highest revenue first. */
function byRegion(bySeller: SellerRow[], sellers: Seller[], revenueCents: number): RegionRow[] {
  const regionOf = new Map(sellers.map((seller) => [seller.id, seller]));
  const regions = new Map<number, RegionRow>();
  for (const row of bySeller) {
    const seller = regionOf.get(row.sellerId) as Seller;
    const region = regions.get(seller.regionId) ?? { regionId: seller.regionId, name: seller.region, sellers: 0, revenueCents: 0, sharePercent: 0 };
    region.sellers += 1;
    region.revenueCents += row.revenueCents;
    regions.set(seller.regionId, region);
  }
  return [...regions.values()]
    .map((region) => ({ ...region, sharePercent: sharePercent(region.revenueCents, revenueCents) }))
    .sort((a, b) => b.revenueCents - a.revenueCents || a.regionId - b.regionId);
}
