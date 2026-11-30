import { expect, test } from '@playwright/test';
import { API_URL, report } from '../../../support/app.ts';
import { monthInDatabase } from '../../../support/database.ts';

test.describe('Ticket back-4: the totals of the sales report are the sum of its rows', () => {
  test('the report of November: the totals equal the rows by seller and the paid sales in the database, refunds apart', async ({ request }) => {
    const answer = await report(request, '2026-11');
    const database = await monthInDatabase('2026-11');
    expect(database.refundedSales, 'November has refunds in the sample data').toBeGreaterThan(0);

    expect(answer.revenueCents).toBe(answer.bySeller.reduce((sum, row) => sum + row.revenueCents, 0));
    expect(answer.sales).toBe(answer.bySeller.reduce((sum, row) => sum + row.sales, 0));
    expect(answer.revenueCents).toBe(database.paidCents);
    expect(answer.sales).toBe(database.paidSales);
    expect(answer.refundedCents).toBe(database.refundedCents);
    expect(answer.refundedSales).toBe(database.refundedSales);
  });

  test('the "All sellers" line of the CSV has the same totals', async ({ request }) => {
    const database = await monthInDatabase('2026-11');
    const response = await request.get(`${API_URL}/api/reports/sales.csv?period=2026-11`);
    expect(response.ok()).toBe(true);

    const total = (await response.text()).split('\n').find((line) => line.startsWith('All sellers,'));

    expect(total).toBeDefined();
    const [, , sales, revenue] = total!.split(',');
    expect(Number(sales)).toBe(database.paidSales);
    expect(revenue).toBe((database.paidCents / 100).toFixed(2));
  });
});
