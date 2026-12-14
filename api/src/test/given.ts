import { getDataSource } from '../db/data-source';
import type { SaleStatus } from '../entities/sale.entity';

/** The four regions, in the order of the sample: West 1, Mountain 2, Midwest 3, Northeast 4. */
const REGIONS = ['West', 'Mountain', 'Midwest', 'Northeast'];

export interface GivenItem {
  productId?: number;
  quantity?: number;
  unitCents: number;
}

async function query<T = Record<string, unknown>>(sql: string, parameters: unknown[] = []): Promise<T[]> {
  return (await getDataSource()).query(sql, parameters);
}

async function regionsExist(): Promise<void> {
  const [{ count }] = await query<{ count: number }>('select count(*)::int as count from regions');
  if (count === 0) {
    await given.regions();
  }
}

let names = 0;

/** A name nobody else in the test has. */
function another(kind: string): string {
  names += 1;
  return `${kind} ${names}`;
}

/**
 * The small rows of a test, written straight to the test database. What a row needs and the test
 * does not give is made up: a sale without a customer gets a new one, and its seller is the
 * customer's owner.
 */
export const given = {
  async regions(): Promise<{ id: number; name: string }[]> {
    return query(`insert into regions (name) select unnest($1::text[]) returning id, name`, [REGIONS]);
  },

  async seller({ name = another('Seller'), regionId = 1 }: { name?: string; regionId?: number } = {}) {
    await regionsExist();
    const [row] = await query<{ id: number }>('insert into sellers (name, region_id) values ($1, $2) returning id', [name, regionId]);
    return { id: row.id, name, regionId };
  },

  async customer({
    company = another('Company'),
    contact = another('Contact'),
    city = 'Portland',
    state = 'OR',
    ownerId,
  }: { company?: string; contact?: string; city?: string; state?: string; ownerId?: number } = {}) {
    const owner = ownerId ?? (await given.seller()).id;
    const [row] = await query<{ id: number }>(
      'insert into customers (company, contact, city, state, owner_id) values ($1, $2, $3, $4, $5) returning id',
      [company, contact, city, state, owner],
    );
    return { id: row.id, company, contact, city, state, ownerId: owner };
  },

  async product({ name = another('Product'), priceCents = 1000 }: { name?: string; priceCents?: number } = {}) {
    const [row] = await query<{ id: number }>('insert into products (name, price_cents) values ($1, $2) returning id', [name, priceCents]);
    return { id: row.id, name, priceCents };
  },

  /** A sale at an instant ('2026-12-01T07:30:00Z' is 11:30 PM of November 30 in Portland). */
  async sale({
    soldAt,
    status = 'paid',
    sellerId,
    customerId,
    items = [{ quantity: 1, unitCents: 10_000 }],
  }: { soldAt: string | Date; status?: SaleStatus; sellerId?: number; customerId?: number; items?: GivenItem[] }) {
    const customer = customerId ?? (await given.customer({ ownerId: sellerId })).id;
    const [{ owner }] = await query<{ owner: number }>('select owner_id as owner from customers where id = $1', [customer]);
    const totalCents = items.reduce((sum, item) => sum + (item.quantity ?? 1) * item.unitCents, 0);
    const [sale] = await query<{ id: number; number: string }>(
      `with next as (select nextval('sales_id_seq') as id)
       insert into sales (id, number, customer_id, seller_id, sold_at, status, total_cents)
       select id, 'SO-' || (100000 + id), $1, $2, $3, $4, $5 from next
       returning id, number`,
      [customer, sellerId ?? owner, new Date(soldAt), status, totalCents],
    );
    for (const item of items) {
      const productId = item.productId ?? (await given.product({ priceCents: item.unitCents })).id;
      await query('insert into sale_items (sale_id, product_id, quantity, unit_cents) values ($1, $2, $3, $4)', [
        sale.id,
        productId,
        item.quantity ?? 1,
        item.unitCents,
      ]);
    }
    return { id: sale.id, number: sale.number, customerId: customer, sellerId: sellerId ?? owner, totalCents };
  },

  async goal(month: string, goalCents: number) {
    await query('insert into goals (month, goal_cents) values ($1, $2)', [month, goalCents]);
  },
};
