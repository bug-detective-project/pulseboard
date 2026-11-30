/**
 * What the database of the run says, read by value for the tickets about the numbers of the
 * reports: the paid and the refunded sales of a month, Portland's month, all regions.
 */
import pg from 'pg';

export interface MonthInDatabase {
  paidCents: number;
  paidSales: number;
  refundedCents: number;
  refundedSales: number;
}

/** Every paid sale in the database of DATABASE_URL, added up by seller: sellerId → sales and cents. */
export async function paidBySeller(): Promise<Map<number, { sales: number; revenueCents: number }>> {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<{ sellerId: number; sales: number; revenueCents: number }>(
      `select seller_id as "sellerId", count(*)::int as sales, sum(total_cents)::bigint::float8 as "revenueCents"
       from sales where status = 'paid' group by seller_id`,
    );
    return new Map(rows.map(({ sellerId, sales, revenueCents }) => [sellerId, { sales, revenueCents }]));
  } finally {
    await client.end();
  }
}

/** The sales of `month` (2026-11) in the database of DATABASE_URL, from midnight to midnight in Portland. */
export async function monthInDatabase(month: string): Promise<MonthInDatabase> {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<MonthInDatabase>(
      `select coalesce(sum(total_cents) filter (where status = 'paid'), 0)::bigint::float8 as "paidCents",
              count(*) filter (where status = 'paid')::int as "paidSales",
              coalesce(sum(total_cents) filter (where status = 'refunded'), 0)::bigint::float8 as "refundedCents",
              count(*) filter (where status = 'refunded')::int as "refundedSales"
       from sales
       where sold_at >= ($1::date)::timestamp at time zone 'America/Los_Angeles'
         and sold_at < (($1::date + interval '1 month')::date)::timestamp at time zone 'America/Los_Angeles'`,
      [`${month}-01`],
    );
    return rows[0];
  } finally {
    await client.end();
  }
}

/**
 * Runs `check` while `month` has no goal in the database of DATABASE_URL (the API refuses to save a
 * goal of zero, so a month without one is a row taken away), and puts the goal back afterwards.
 */
export async function withoutGoal(month: string, check: () => Promise<void>): Promise<void> {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<{ goal_cents: number }>('delete from goals where month = $1 returning goal_cents', [month]);
    try {
      await check();
    } finally {
      for (const row of rows) {
        await client.query('insert into goals (month, goal_cents) values ($1, $2)', [month, row.goal_cents]);
      }
    }
  } finally {
    await client.end();
  }
}
