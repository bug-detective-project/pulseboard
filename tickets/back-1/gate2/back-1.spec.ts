import { expect, test } from '@playwright/test';
import { API_URL } from '../../../support/app.ts';
import { countQueries } from '../../../support/measure.ts';

/** The most queries a page of sales may cost: the fixed list costs 2 for any size; one query per sale costs 202 and 802. */
const MOST = 6;

const REGIONS = ['West', 'Mountain', 'Midwest', 'Northeast'];

interface SaleRow {
  number: string;
  customer: { company: string };
  seller: { name: string; region: string };
  items: number;
  totalCents: number;
}

test.describe('Ticket back-1: a page of sales costs a few queries, whatever its size', () => {
  test('GET /api/sales costs the same number of queries for 50 rows and for 200, and at most 6', async ({ request }) => {
    const page = (size: number) => request.get(`${API_URL}/api/sales?pageSize=${size}`).then((response) => response.json());
    await page(50);

    const fifty = await countQueries(() => page(50));
    const twoHundred = await countQueries(() => page(200));

    expect(fifty, `queries for 50 rows: ${fifty}; for 200 rows: ${twoHundred}`).toBe(twoHundred);
    expect(fifty).toBeLessThanOrEqual(MOST);
  });

  test('every row still has its customer, its seller with the region, and its items', async ({ request }) => {
    const response = await request.get(`${API_URL}/api/sales?pageSize=200`);
    expect(response.ok()).toBe(true);
    const { total, sales } = (await response.json()) as { total: number; sales: SaleRow[] };

    expect(sales).toHaveLength(Math.min(200, total));
    for (const sale of sales) {
      expect(sale.customer.company, sale.number).not.toBe('');
      expect(sale.seller.name, sale.number).not.toBe('');
      expect(REGIONS, sale.number).toContain(sale.seller.region);
      expect(sale.items, sale.number).toBeGreaterThan(0);
    }
  });
});
