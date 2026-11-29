import { beforeEach, describe, expect, it } from 'vitest';
import { useApi } from '../test/api';
import { given } from '../test/given';
import { countQueries } from '../test/queries';

/** `count` paid sales, one an hour going back from 9 AM of December 15 in Portland (17:00 UTC). */
async function hourlySales(count: number, customerId?: number) {
  const sales = [];
  for (let hour = 0; hour < count; hour += 1) {
    sales.push(await given.sale({ soldAt: new Date(Date.parse('2026-12-15T17:00:00Z') - hour * 3_600_000), customerId, items: [{ unitCents: 1000 + hour }] }));
  }
  return sales;
}

describe('GET /api/sales', () => {
  const api = useApi({ database: true });

  beforeEach(async () => {
    await given.regions();
  });

  it('pages 50 at a time, newest first', async () => {
    const sales = await hourlySales(60);

    const first = await api.get('/api/sales');
    const second = await api.get('/api/sales?page=2');

    expect(first.body).toMatchObject({ total: 60, page: 1, pageSize: 50, from: '2026-09-17', to: '2026-12-15' });
    expect(first.body.sales).toHaveLength(50);
    expect(first.body.sales[0].number).toBe(sales[0].number);
    expect(second.body.sales.map((sale: { number: string }) => sale.number)).toEqual(sales.slice(50).map((sale) => sale.number));
  });

  it('gives each sale its customer, seller, region, items and status', async () => {
    const seller = await given.seller({ name: 'José Ramírez', regionId: 2 });
    const cafe = await given.customer({ company: 'Café Añejo Roasters', ownerId: seller.id });
    const sale = await given.sale({ soldAt: '2026-12-15T17:42:00Z', customerId: cafe.id, items: [{ quantity: 2, unitCents: 1250 }, { quantity: 1, unitCents: 500 }] });

    const { body } = await api.get('/api/sales');

    expect(body.sales).toEqual([
      {
        id: sale.id,
        number: sale.number,
        soldAt: '2026-12-15T17:42:00.000Z',
        customer: { id: cafe.id, company: 'Café Añejo Roasters' },
        seller: { id: seller.id, name: 'José Ramírez', region: 'Mountain' },
        items: 3,
        status: 'paid',
        totalCents: 3000,
      },
    ]);
  });

  it('filters by seller, status and text together', async () => {
    const jose = await given.seller({ name: 'José Ramírez', regionId: 2 });
    const zoe = await given.seller({ name: 'Zoë Lindqvist', regionId: 3 });
    const cafe = await given.customer({ company: 'Café Añejo Roasters', ownerId: jose.id });
    const blue = await given.customer({ company: 'Blue Mesa Brewing', ownerId: jose.id });
    const lake = await given.customer({ company: 'Lakeshore Legal Group', ownerId: zoe.id });
    const wanted = await given.sale({ soldAt: '2026-12-10T18:00:00Z', customerId: cafe.id });
    await given.sale({ soldAt: '2026-12-11T18:00:00Z', customerId: cafe.id, status: 'refunded' });
    await given.sale({ soldAt: '2026-12-12T18:00:00Z', customerId: blue.id });
    await given.sale({ soldAt: '2026-12-13T18:00:00Z', customerId: lake.id });

    const filtered = await api.get(`/api/sales?sellerId=${jose.id}&status=paid&q=anejo`);
    const byNumber = await api.get(`/api/sales?q=${wanted.number.toLowerCase()}`);
    const refunded = await api.get('/api/sales?status=refunded');
    const mountain = await api.get('/api/sales?regionId=3');

    expect(filtered.body.sales.map((sale: { id: number }) => sale.id)).toEqual([wanted.id]);
    expect(byNumber.body.sales.map((sale: { id: number }) => sale.id)).toEqual([wanted.id]);
    expect(refunded.body).toMatchObject({ total: 1, sales: [{ status: 'refunded' }] });
    expect(mountain.body.sales.map((sale: { customer: { company: string } }) => sale.customer.company)).toEqual(['Lakeshore Legal Group']);
  });

  it('sorts by total', async () => {
    await given.sale({ soldAt: '2026-12-10T18:00:00Z', items: [{ unitCents: 2000 }] });
    await given.sale({ soldAt: '2026-12-11T18:00:00Z', items: [{ unitCents: 500 }] });
    await given.sale({ soldAt: '2026-12-12T18:00:00Z', items: [{ unitCents: 9000 }] });

    const ascending = await api.get('/api/sales?sort=total&dir=asc');
    const descending = await api.get('/api/sales?sort=total');

    expect(ascending.body.sales.map((sale: { totalCents: number }) => sale.totalCents)).toEqual([500, 2000, 9000]);
    expect(descending.body.sales.map((sale: { totalCents: number }) => sale.totalCents)).toEqual([9000, 2000, 500]);
  });

  it('refuses a page size it does not offer', async () => {
    const size = await api.get('/api/sales?pageSize=25');
    const days = await api.get('/api/sales?days=14&page=0');

    expect(size.status).toBe(422);
    expect(size.body).toEqual({ error: 'Check the highlighted fields', fields: { pageSize: 'Choose 50, 100 or 200 rows' } });
    expect(days.body).toEqual({
      error: 'Check the highlighted fields',
      fields: { days: 'Choose 7, 30, 90 or 365 days', page: 'Enter a whole number above zero' },
    });
  });

  it('costs the same number of queries for 50 and for 200 rows, at most 3', async () => {
    const customer = await given.customer({ company: 'Harper Logistics' });
    await hourlySales(210, customer.id);

    const fifty = await countQueries(() => api.get('/api/sales?pageSize=50'));
    const twoHundred = await countQueries(() => api.get('/api/sales?pageSize=200'));

    expect(fifty).toBe(twoHundred);
    expect(fifty).toBeLessThanOrEqual(3);
  }, 30_000);

  it('gives a sale with its items, and 404 for one that does not exist', async () => {
    const copyPaper = await given.product({ name: 'Harbor Copy paper, 10 reams', priceCents: 5499 });
    const pens = await given.product({ name: 'Pine Ballpoint pens, box of 12', priceCents: 899 });
    const sale = await given.sale({
      soldAt: '2026-12-15T17:42:00Z',
      items: [{ productId: copyPaper.id, quantity: 2, unitCents: 5499 }, { productId: pens.id, quantity: 1, unitCents: 899 }],
    });

    const found = await api.get(`/api/sales/${sale.id}`);
    const missing = await api.get('/api/sales/999999');
    const nonsense = await api.get('/api/sales/abc');

    expect(found.body).toMatchObject({
      id: sale.id,
      number: sale.number,
      totalCents: 11_897,
      items: [
        { product: 'Harbor Copy paper, 10 reams', quantity: 2, unitCents: 5499 },
        { product: 'Pine Ballpoint pens, box of 12', quantity: 1, unitCents: 899 },
      ],
    });
    expect(missing.status).toBe(404);
    expect(missing.body).toEqual({ error: 'Sale not found' });
    expect(nonsense.status).toBe(404);
  });

  it('exports every row of the filter as CSV', async () => {
    const seller = await given.seller({ name: 'José Ramírez', regionId: 2 });
    const pena = await given.customer({ company: 'Peña & Sons, Dental', ownerId: seller.id });
    const sale = await given.sale({ soldAt: '2026-12-15T17:42:00Z', customerId: pena.id, items: [{ quantity: 3, unitCents: 41_163 }] });
    await hourlySales(60);
    await given.sale({ soldAt: '2026-12-14T18:00:00Z', status: 'refunded' });

    const all = await api.get('/api/sales.csv');
    const paid = await api.get('/api/sales.csv?status=paid&days=7');

    expect(all.status).toBe(200);
    expect(all.headers['content-type']).toBe('text/csv; charset=utf-8');
    expect(all.headers['content-disposition']).toBe('attachment; filename="sales.csv"');
    const lines = all.text.trim().split('\n');
    expect(lines[0]).toBe('Order,Date,Customer,Seller,Items,Status,Total');
    expect(lines).toHaveLength(1 + 62);
    expect(lines).toContain(`${sale.number},2026-12-15 09:42,"Peña & Sons, Dental",José Ramírez,3,Paid,1234.89`);
    expect(paid.text.trim().split('\n')).toHaveLength(1 + 61);
  });
});
