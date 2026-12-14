import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TIME_ZONE } from '../clock';
import { NoticeService } from '../notice/notice.service';
import { instants, lastDays } from '../periods';
import type { LatestSale, Overview, OverviewDay, OverviewTotals, RegionRevenue, TopSeller } from './overview.dto';

/** The numbers of the overview: paid sales only, in the last 7, 30 or 90 days. */
@Injectable()
export class OverviewService {
  constructor(
    private readonly db: DataSource,
    private readonly notices: NoticeService,
  ) {}

  async overview(days: number, today: string, regionId?: number): Promise<Overview> {
    const period = lastDays(days, today);
    const { start, end } = instants(period);
    const before = instants({ from: period.previousFrom, to: period.previousTo });
    const region = regionId ?? null;

    const [totals] = await this.db.query(
      `select coalesce(sum(s.total_cents) filter (where s.sold_at >= $1), 0) as revenue,
              count(*) filter (where s.sold_at >= $1) as sales,
              coalesce(sum(s.total_cents) filter (where s.sold_at < $1), 0) as previous_revenue,
              count(*) filter (where s.sold_at < $1) as previous_sales
       from sales s
       join sellers se on se.id = s.seller_id
       where s.status = 'paid' and s.sold_at >= $2 and s.sold_at < $3 and ($4::int is null or se.region_id = $4)`,
      [start, before.start, end, region],
    );

    const byDay: OverviewDay[] = await this.db.query(
      `select (s.sold_at at time zone $4)::date::text as day, sum(s.total_cents) as "revenueCents", count(*) as sales
       from sales s
       join sellers se on se.id = s.seller_id
       where s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2 and ($3::int is null or se.region_id = $3)
       group by 1
       order by 1`,
      [start, end, region, TIME_ZONE],
    );

    const topSellers: TopSeller[] = await this.db.query(
      `select se.id as "sellerId", se.name, r.name as region, count(*) as sales, sum(s.total_cents) as "revenueCents"
       from sales s
       join sellers se on se.id = s.seller_id
       join regions r on r.id = se.region_id
       where s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2 and ($3::int is null or se.region_id = $3)
       group by se.id, r.name
       order by "revenueCents" desc, se.name
       limit 4`,
      [start, end, region],
    );

    const byRegion: RegionRevenue[] = await this.db.query(
      `select r.id as "regionId", r.name, coalesce(sum(s.total_cents), 0) as "revenueCents"
       from regions r
       left join sellers se on se.region_id = r.id
       left join sales s on s.seller_id = se.id and s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2
       where $3::int is null or r.id = $3
       group by r.id
       order by "revenueCents" desc, r.id`,
      [start, end, region],
    );

    const latest: LatestSale[] = await this.db.query(
      `select s.id, s.number, c.company as customer, se.name as seller,
              (select sum(i.quantity) from sale_items i where i.sale_id = s.id)::int as items,
              s.sold_at as "soldAt", s.total_cents as "totalCents"
       from sales s
       join customers c on c.id = s.customer_id
       join sellers se on se.id = s.seller_id
       where s.status = 'paid' and s.sold_at >= $1 and s.sold_at < $2 and ($3::int is null or se.region_id = $3)
       order by s.sold_at desc, s.id desc
       limit 5`,
      [start, end, region],
    );

    return {
      from: period.from,
      to: period.to,
      ...summary(totals.revenue, totals.sales),
      previous: summary(totals.previous_revenue, totals.previous_sales),
      byDay,
      topSellers,
      byRegion,
      latest,
      notice: this.notices.forDay(today),
    };
  }
}

function summary(revenueCents: number, sales: number): OverviewTotals {
  return { revenueCents, sales, averageCents: sales === 0 ? 0 : Math.round(revenueCents / sales) };
}
