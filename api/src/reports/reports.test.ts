import { beforeEach, describe, expect, it } from 'vitest';
import { getDataSource } from '../db/data-source';
import { useApi } from '../test/api';
import { given } from '../test/given';
import { blocksRead } from '../test/queries';

interface SellerRow {
  name: string;
  sales: number;
  revenueCents: number;
  sharePercent: number;
}

describe('GET /api/reports/sales', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
  });

  it('reports a month: paid sales only, refunds counted apart', async () => {
    await given.sale({ soldAt: '2026-11-05T18:00:00Z', items: [{ unitCents: 1000 }] });
    await given.sale({ soldAt: '2026-11-20T18:00:00Z', items: [{ unitCents: 2500 }] });
    await given.sale({ soldAt: '2026-11-21T18:00:00Z', status: 'refunded', items: [{ unitCents: 700 }] });
    await given.sale({ soldAt: '2026-12-02T18:00:00Z', items: [{ unitCents: 9000 }] });

    const november = await api.get('/api/reports/sales?period=2026-11');
    const fallback = await api.get('/api/reports/sales');

    expect(november.status).toBe(200);
    expect(november.body).toMatchObject({
      from: '2026-11-01',
      to: '2026-11-30',
      revenueCents: 3500,
      sales: 2,
      averageCents: 1750,
      refundedCents: 700,
      refundedSales: 1,
    });
    // Without a period: the last whole month before the app's day.
    expect(fallback.body).toEqual(november.body);
  });

  it('the totals are the sum of the rows by seller', async () => {
    const marisol = await given.seller({ name: 'Marisol Vega', regionId: 1 });
    const tobias = await given.seller({ name: 'Tobias Engel', regionId: 1 });
    const jose = await given.seller({ name: 'José Ramírez', regionId: 2 });
    for (const [seller, cents] of [[marisol, 12_000], [marisol, 3000], [tobias, 7000], [jose, 4001]] as const) {
      await given.sale({ soldAt: '2026-11-10T18:00:00Z', sellerId: seller.id, items: [{ unitCents: cents }] });
    }

    const { body } = await api.get('/api/reports/sales?period=2026-11');

    expect(body.bySeller.map((row: SellerRow) => [row.name, row.sales, row.revenueCents, row.sharePercent])).toEqual([
      ['Marisol Vega', 2, 15_000, 57.7],
      ['Tobias Engel', 1, 7000, 26.9],
      ['José Ramírez', 1, 4001, 15.4],
    ]);
    expect(body.revenueCents).toBe(body.bySeller.reduce((sum: number, row: SellerRow) => sum + row.revenueCents, 0));
    expect(body.sales).toBe(4);
    expect(body.byRegion).toEqual([
      { regionId: 1, name: 'West', sellers: 2, revenueCents: 22_000, sharePercent: 84.6 },
      { regionId: 2, name: 'Mountain', sellers: 1, revenueCents: 4001, sharePercent: 15.4 },
    ]);
  });

  it('a sale at 11:30 PM of Portland on November 30 belongs to November', async () => {
    await given.sale({ soldAt: '2026-12-01T07:30:00Z', items: [{ unitCents: 1000 }] });
    // 11:59 PM of October 31 in Portland, still on summer time.
    await given.sale({ soldAt: '2026-11-01T06:59:00Z', items: [{ unitCents: 2000 }] });

    const november = await api.get('/api/reports/sales?period=2026-11');
    const october = await api.get('/api/reports/sales?period=2026-10');

    expect(november.body).toMatchObject({ revenueCents: 1000, sales: 1 });
    expect(october.body).toMatchObject({ revenueCents: 2000, sales: 1 });
  });

  it('compares a month with the month before', async () => {
    await given.sale({ soldAt: '2026-10-15T18:00:00Z', items: [{ unitCents: 4000 }] });
    await given.sale({ soldAt: '2026-10-16T18:00:00Z', status: 'refunded', items: [{ unitCents: 900 }] });
    await given.sale({ soldAt: '2026-11-15T18:00:00Z', items: [{ unitCents: 5000 }] });

    const { body } = await api.get('/api/reports/sales?period=2026-11');

    expect(body.previousRevenueCents).toBe(4000);
  });

  it('reports the year to date and everything', async () => {
    await given.sale({ soldAt: '2025-06-01T18:00:00Z', items: [{ unitCents: 1000 }] });
    await given.sale({ soldAt: '2026-02-01T18:00:00Z', items: [{ unitCents: 2000 }] });
    await given.sale({ soldAt: '2026-12-10T18:00:00Z', items: [{ unitCents: 3000 }] });

    const ytd = await api.get('/api/reports/sales?period=ytd');
    const all = await api.get('/api/reports/sales?period=all');

    expect(ytd.body).toMatchObject({ from: '2026-01-01', to: '2026-12-15', revenueCents: 5000, sales: 2, previousRevenueCents: null });
    expect(all.body).toMatchObject({ from: '2025-06-01', to: '2026-12-15', revenueCents: 6000, sales: 3, previousRevenueCents: null });
  });

  it('answers zeros and empty lists for a month with no sale', async () => {
    const { body } = await api.get('/api/reports/sales?period=2026-11');

    expect(body).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
      revenueCents: 0,
      sales: 0,
      averageCents: 0,
      refundedCents: 0,
      refundedSales: 0,
      previousRevenueCents: 0,
      bySeller: [],
      byRegion: [],
    });
  });

  it('filters by region', async () => {
    const west = await given.seller({ name: 'Marisol Vega', regionId: 1 });
    const mountain = await given.seller({ name: 'José Ramírez', regionId: 2 });
    await given.sale({ soldAt: '2026-11-10T18:00:00Z', sellerId: west.id, items: [{ unitCents: 9000 }] });
    await given.sale({ soldAt: '2026-11-10T19:00:00Z', sellerId: mountain.id, items: [{ unitCents: 1500 }] });
    await given.sale({ soldAt: '2026-11-11T19:00:00Z', sellerId: mountain.id, status: 'refunded', items: [{ unitCents: 300 }] });

    const { body } = await api.get('/api/reports/sales?period=2026-11&regionId=2');

    expect(body).toMatchObject({ revenueCents: 1500, sales: 1, refundedCents: 300, bySeller: [{ name: 'José Ramírez', sharePercent: 100 }] });
  });

  it('reads only the month\'s part of the table', async () => {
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

    const blocks = await blocksRead(() => api.get('/api/reports/sales?period=2026-11'), '%"sellerId", s.total_cents as "totalCents"%');

    expect(blocks).toBeGreaterThan(0);
    expect(blocks).toBeLessThan(pages / 2);
  });

  it('exports the rows and the total as CSV', async () => {
    const marisol = await given.seller({ name: 'Marisol Vega', regionId: 1 });
    const jose = await given.seller({ name: 'José Ramírez', regionId: 2 });
    await given.sale({ soldAt: '2026-11-10T18:00:00Z', sellerId: marisol.id, items: [{ unitCents: 10_000 }] });
    await given.sale({ soldAt: '2026-11-11T18:00:00Z', sellerId: marisol.id, items: [{ unitCents: 20_000 }] });
    await given.sale({ soldAt: '2026-11-12T18:00:00Z', sellerId: jose.id, items: [{ unitCents: 5000 }] });

    const answer = await api.get('/api/reports/sales.csv?period=2026-11');

    expect(answer.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(answer.headers['content-disposition']).toBe('attachment; filename="report-2026-11.csv"');
    expect(answer.text).toBe(
      [
        'Seller,Region,Sales,Revenue,Average,Share',
        'Marisol Vega,West,2,300.00,150.00,85.7',
        'José Ramírez,Mountain,1,50.00,50.00,14.3',
        'All sellers,,3,350.00,116.67,100.0',
        '',
      ].join('\n'),
    );
  });

  it('refuses a period it does not know', async () => {
    for (const period of ['2026-13', 'last', '2026-1']) {
      const answer = await api.get(`/api/reports/sales?period=${period}`);
      expect(answer.status).toBe(422);
      expect(answer.body).toEqual({ error: 'Check the highlighted fields', fields: { period: 'Choose a month like 2026-11, ytd or all' } });
    }
  });
});
