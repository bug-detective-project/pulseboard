import { expect, test } from '@playwright/test';
import { API_URL, CUSTOMERS } from '../../../support/app.ts';

// A reader whose browser speaks German; PulseBoard is written in American English for everyone.
test.use({ locale: 'de-DE' });

const COUNT = new Intl.NumberFormat('en-US');

async function matches(request: import('@playwright/test').APIRequestContext, q: string): Promise<number> {
  const response = await request.get(`${API_URL}/api/customers?q=${encodeURIComponent(q)}`);
  expect(response.ok()).toBe(true);
  return ((await response.json()) as { total: number }).total;
}

test.describe('Ticket front-7: the customer list speaks American English in any browser', () => {
  test('one match says "1 customer matches", and the last purchase is an American date', async ({ page, request }) => {
    const { company, lastPurchase } = CUSTOMERS.unique;
    expect(await matches(request, company), `only one customer is called ${company}`).toBe(1);

    await page.goto('/customers');
    expect(await page.evaluate(() => navigator.language)).toBe('de-DE');
    await page.getByRole('searchbox', { name: 'Search customers' }).fill(company);

    await expect(page.getByText(`1 customer matches "${company}"`)).toBeVisible();
    const row = page.getByRole('table', { name: 'Customers' }).getByRole('row').filter({ hasText: company });
    await expect(row).toContainText(lastPurchase);
  });

  test('many matches are counted with a comma for the thousands', async ({ page, request }) => {
    const total = await matches(request, 'a');
    expect(total, 'a search for "a" finds more than a thousand customers').toBeGreaterThanOrEqual(1000);

    await page.goto('/customers');
    await page.getByRole('searchbox', { name: 'Search customers' }).fill('a');

    await expect(page.getByText(`${COUNT.format(total)} customers match "a"`)).toBeVisible();
  });
});
