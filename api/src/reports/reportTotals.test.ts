import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';

interface SellerRow {
  name: string;
  sales: number;
  revenueCents: number;
}

describe('the totals of the sales report, with refunds in the month', () => {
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

    expect(november.status).toBe(200);
    expect(november.body).toMatchObject({ revenueCents: 3500, sales: 2, averageCents: 1750, refundedCents: 700, refundedSales: 1 });
    expect(november.body.revenueCents).toBe(november.body.bySeller.reduce((sum: number, row: SellerRow) => sum + row.revenueCents, 0));
    expect(november.body.sales).toBe(november.body.bySeller.reduce((sum: number, row: SellerRow) => sum + row.sales, 0));
  });

  it('filters by region, the refund of that region apart too', async () => {
    const west = await given.seller({ name: 'Marisol Vega', regionId: 1 });
    const mountain = await given.seller({ name: 'José Ramírez', regionId: 2 });
    await given.sale({ soldAt: '2026-11-10T18:00:00Z', sellerId: west.id, items: [{ unitCents: 9000 }] });
    await given.sale({ soldAt: '2026-11-10T19:00:00Z', sellerId: mountain.id, items: [{ unitCents: 1500 }] });
    await given.sale({ soldAt: '2026-11-11T19:00:00Z', sellerId: mountain.id, status: 'refunded', items: [{ unitCents: 300 }] });

    const { body } = await api.get('/api/reports/sales?period=2026-11&regionId=2');

    expect(body).toMatchObject({ revenueCents: 1500, sales: 1, refundedCents: 300, refundedSales: 1, bySeller: [{ name: 'José Ramírez', sharePercent: 100 }] });
  });

  it('writes the same totals in the last line of the CSV', async () => {
    const marisol = await given.seller({ name: 'Marisol Vega', regionId: 1 });
    await given.sale({ soldAt: '2026-11-10T18:00:00Z', sellerId: marisol.id, items: [{ unitCents: 10_000 }] });
    await given.sale({ soldAt: '2026-11-11T18:00:00Z', sellerId: marisol.id, items: [{ unitCents: 20_000 }] });
    await given.sale({ soldAt: '2026-11-12T18:00:00Z', sellerId: marisol.id, status: 'refunded', items: [{ unitCents: 5000 }] });

    const answer = await api.get('/api/reports/sales.csv?period=2026-11');

    expect(answer.text.split('\n').slice(1)).toEqual(['Marisol Vega,West,2,300.00,150.00,100.0', 'All sellers,,2,300.00,150.00,100.0', '']);
  });
});
