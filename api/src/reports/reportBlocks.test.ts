import { describe, expect, it } from 'vitest';
import { getDataSource } from '../db/data-source';
import { useApi } from '../test/api';
import { given } from '../test/given';
import { blocksRead } from '../test/queries';

describe('the sales report of a month, in blocks read', () => {
  const api = useApi({ database: true });

  it('reads only the month\'s part of the table', async () => {
    await given.regions();
    const customer = await given.customer({ company: 'Harper Logistics' });
    const db = await getDataSource();
    // 5,000 paid sales, one every three and a half hours over the two years before the app's day.
    await db.query(
      `insert into sales (number, customer_id, seller_id, sold_at, status, total_cents)
       select 'SO-' || (200000 + n), $1, $2, timestamptz '2026-12-15 17:00:00+00' - n * interval '3 hours 30 minutes', 'paid', 1000 + n % 500
       from generate_series(1, 5000) as n`,
      [customer.id, customer.ownerId],
    );
    await db.query('analyze sales');
    const [{ pages }] = await db.query(`select relpages as pages from pg_class where relname = 'sales'`);

    // Every query of the report that reads the sales, whatever its text: together, less than one
    // read of the whole table.
    const blocks = await blocksRead(() => api.get('/api/reports/sales?period=2026-11'), '%from sales%');

    expect(blocks).toBeGreaterThan(0);
    expect(blocks).toBeLessThan(pages);
  });
});
