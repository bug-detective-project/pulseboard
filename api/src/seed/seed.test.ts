import type { DataSource } from 'typeorm';
import { beforeAll, describe, expect, it } from 'vitest';
import { getDataSource } from '../db/data-source';
import { TODAY } from '../test/api';
import { useTestDatabase } from '../test/database';
import { resetDatabase } from './seed';

/** The generator of the full sample, asked for fewer sales: the tests never load the full data. */
const SALES = 2000;

describe('the sample data', () => {
  useTestDatabase({ emptyEachTest: false });
  let db: DataSource;

  async function one<T = Record<string, unknown>>(sql: string): Promise<T> {
    const rows = await db.query(sql);
    return rows[0];
  }

  /** Every row of the sales and their items, as one text: equal texts are equal data. */
  async function digest(): Promise<string> {
    const { sales } = await one<{ sales: string }>(`select md5(string_agg(s::text, ',' order by s.id)) as sales from sales s`);
    const { items } = await one<{ items: string }>(`select md5(string_agg(i::text, ',' order by i.id)) as items from sale_items i`);
    const { customers } = await one<{ customers: string }>(`select md5(string_agg(c::text, ',' order by c.id)) as customers from customers c`);
    return `${sales} ${items} ${customers}`;
  }

  beforeAll(async () => {
    await resetDatabase(TODAY, { sales: SALES });
    db = await getDataSource();
  }, 60_000);

  it('has four regions, forty sellers, 2,000 customers, 300 products and the sales asked for', async () => {
    const regions = await db.query(`select r.name, count(s.id)::int as sellers from regions r join sellers s on s.region_id = r.id group by r.id order by r.id`);
    expect(regions).toEqual([
      { name: 'West', sellers: 11 },
      { name: 'Mountain', sellers: 9 },
      { name: 'Midwest', sellers: 10 },
      { name: 'Northeast', sellers: 10 },
    ]);
    expect(await one(`select (select count(*) from customers)::int as customers, (select count(*) from products)::int as products, (select count(*) from sales)::int as sales`)).toEqual({
      customers: 2000,
      products: 300,
      sales: SALES,
    });
  });

  it('has the customers of the mocks with their contacts and owners', async () => {
    const rows = await db.query(`
      select c.company, c.contact, c.city || ', ' || c.state as city, s.name as owner
      from customers c join sellers s on s.id = c.owner_id
      where c.company in ('Café Añejo Roasters', 'Peña & Sons Dental', 'Brontë Bookkeeping', 'Noël Design Studio', 'San José Print Shop', 'Josefina''s Bakery Supply')
      order by c.company`);
    expect(rows).toEqual([
      { company: 'Brontë Bookkeeping', contact: 'Zoë Hart', city: 'Boston, MA', owner: 'Renée Dubois' },
      { company: 'Café Añejo Roasters', contact: 'José Álvarez', city: 'Santa Fe, NM', owner: 'José Ramírez' },
      { company: 'Josefina\'s Bakery Supply', contact: 'Carla Nuñez', city: 'El Paso, TX', owner: 'Kenji Watanabe' },
      { company: 'Noël Design Studio', contact: 'Noël Bergström', city: 'Portland, OR', owner: 'Marisol Vega' },
      { company: 'Peña & Sons Dental', contact: 'Inés Peña', city: 'Tucson, AZ', owner: 'José Ramírez' },
      { company: 'San José Print Shop', contact: 'Marcus Lee', city: 'San Jose, CA', owner: 'Marisol Vega' },
    ]);
  });

  it('every sale\'s total is the sum of its items', async () => {
    const totals = await one(`
      select count(*) filter (where s.total_cents <> i.total)::int as wrong,
             min(i.lines)::int as fewest, max(i.lines)::int as most
      from sales s
      join (select sale_id, sum(quantity * unit_cents) as total, count(*) as lines from sale_items group by sale_id) i on i.sale_id = s.id`);
    expect(totals).toEqual({ wrong: 0, fewest: 1, most: 5 });
  });

  it('no sale on Thanksgiving, and none after 10 AM today', async () => {
    const days = await one<{ thanksgiving: number; late: number; first: string }>(`
      select count(*) filter (where (sold_at at time zone 'America/Los_Angeles')::date in ('2025-11-27', '2026-11-26'))::int as thanksgiving,
             count(*) filter (where sold_at >= timestamp '2026-12-15 10:00' at time zone 'America/Los_Angeles')::int as late,
             min((sold_at at time zone 'America/Los_Angeles')::date)::text as first
      from sales`);
    expect(days).toEqual({ thanksgiving: 0, late: 0, first: expect.any(String) });
    // Two years that end on the app's day.
    expect(days.first >= '2024-12-16').toBe(true);
  });

  it('about 2% of the sales are refunded', async () => {
    const { refunded } = await one<{ refunded: number }>(`select avg((status = 'refunded')::int)::float as refunded from sales`);
    expect(refunded).toBeGreaterThan(0.01);
    expect(refunded).toBeLessThan(0.03);
  });

  it('every customer\'s owner sells in the customer\'s region', async () => {
    // A state whose customers are owned by sellers of two regions would put a customer in the wrong one.
    const mixed = await db.query(`
      select c.state from customers c join sellers s on s.id = c.owner_id
      group by c.state having count(distinct s.region_id) > 1`);
    expect(mixed).toEqual([]);
    const sold = await one(`select count(*)::int as other from sales s join customers c on c.id = s.customer_id where s.seller_id <> c.owner_id`);
    expect(sold).toEqual({ other: 0 });
  });

  it('resetting twice gives the same data', async () => {
    const before = await digest();
    await resetDatabase(TODAY, { sales: SALES });
    expect(await digest()).toBe(before);
  }, 60_000);

  it('the goal of the app\'s month is 42,000,000', async () => {
    expect(await one(`select goal_cents from goals where month = '2026-12'`)).toEqual({ goal_cents: 42_000_000 });
    expect(await one(`select count(*)::int as months, min(month) as first from goals`)).toEqual({ months: 25, first: '2024-12' });
  });
});
