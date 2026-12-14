import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TIME_ZONE } from '../clock';
import { instants, lastDays } from '../periods';
import { likePattern } from '../query';
import type { CustomerFilters, CustomerPage, CustomerRow } from './customers.dto';

const PAGE_SIZE = 25;

@Injectable()
export class CustomersService {
  constructor(private readonly db: DataSource) {}

  /**
   * A page of customers. Every word of `q` has to appear in the company, the contact or the city,
   * whatever the accents and the capitals.
   */
  async page(filters: CustomerFilters, page: number, today: string): Promise<CustomerPage> {
    const words = filters.q
      .split(/\s+/)
      .filter((word) => word !== '')
      .map(likePattern);
    const parameters: unknown[] = [];
    const conditions: string[] = [];
    for (const word of words) {
      parameters.push(word);
      const placeholder = `$${parameters.length}`;
      conditions.push(`(c.company ilike ${placeholder} escape '\\' or c.contact ilike ${placeholder} escape '\\' or c.city ilike ${placeholder} escape '\\')`);
    }
    if (filters.ownerId !== undefined) {
      parameters.push(filters.ownerId);
      conditions.push(`c.owner_id = $${parameters.length}`);
    }
    if (filters.regionId !== undefined) {
      parameters.push(filters.regionId);
      conditions.push(`o.region_id = $${parameters.length}`);
    }
    const where = conditions.length > 0 ? `where ${conditions.join(' and ')}` : '';
    const [{ total }] = await this.db.query(`select count(*) as total from customers c join sellers o on o.id = c.owner_id ${where}`, parameters);

    const year = instants(lastDays(365, today));
    const direction = filters.dir === 'asc' ? 'asc' : 'desc';
    const order = filters.sort === 'lastPurchase' ? `stats.last_purchase ${direction} nulls last, c.company, c.id` : `c.company ${direction}, c.id ${direction}`;
    const next = parameters.length;
    const rows: (Omit<CustomerRow, 'owner'> & { ownerId: number; ownerName: string })[] = await this.db.query(
      `select c.id, c.company, c.contact, c.city, c.state, o.id as "ownerId", o.name as "ownerName",
              stats.sales_12m as "sales12m", stats.revenue_12m as "revenue12mCents",
              (stats.last_purchase at time zone $${next + 3})::date::text as "lastPurchase"
       from customers c
       join sellers o on o.id = c.owner_id
       cross join lateral (
         select count(*) filter (where s.sold_at >= $${next + 1} and s.sold_at < $${next + 2}) as sales_12m,
                coalesce(sum(s.total_cents) filter (where s.sold_at >= $${next + 1} and s.sold_at < $${next + 2}), 0) as revenue_12m,
                max(s.sold_at) as last_purchase
         from sales s
         where s.customer_id = c.id and s.status = 'paid'
       ) stats
       ${where}
       order by ${order}
       limit $${next + 4} offset $${next + 5}`,
      [...parameters, year.start, year.end, TIME_ZONE, PAGE_SIZE, (page - 1) * PAGE_SIZE],
    );
    const customers = rows.map(({ ownerId, ownerName, ...customer }) => ({ ...customer, owner: { id: ownerId, name: ownerName } }));
    return { total, page, pageSize: PAGE_SIZE, customers };
  }
}
