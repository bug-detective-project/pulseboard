import { expect, test } from '@playwright/test';
import { overview } from '../../../support/app.ts';

test.describe('Ticket front-6: a day with no sale is a zero on the chart, not a missing day', () => {
  test('the chart of the last 30 days covers the whole period and says Thanksgiving had no sale', async ({ page, request }) => {
    const data = await overview(request, 30);
    expect(data.from).toBe('2026-11-16');
    expect(data.byDay.some((day) => day.day === '2026-11-26'), 'the API sends only the days with sales').toBe(false);

    await page.goto('/');

    // The chart describes itself to screen readers: the period it covers and its days with no sale.
    const chart = page.getByRole('img', { name: /^Sales by day from Nov 16 to Dec 15, 2026\./ });
    await expect(chart).toBeVisible({ timeout: 15_000 });
    await expect(chart).toHaveAccessibleName(/No sale on Thursday, Nov 26\./);
  });

  test('the table of the days for screen readers still has one row a day, Thanksgiving with $0.00', async ({ page }) => {
    await page.goto('/');

    const days = page.getByRole('table', { name: 'Sales by day, one row a day' });
    await expect(days.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(30);
    await expect(days.getByRole('row').filter({ hasText: 'Nov 26, 2026' })).toContainText('$0.00');
  });
});
