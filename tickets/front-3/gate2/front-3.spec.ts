import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { salesPage } from '../../../support/app.ts';

/** The most rows of sales the table may hold in the document at once. */
const MOST_ROWS = 200;

const table = (page: Page) => page.getByRole('table', { name: 'Sales' });

/** The rows that are sales: the row of headers has no cell. */
const saleRows = (page: Page) => table(page).getByRole('row').filter({ has: page.getByRole('cell') });

test.describe('Ticket front-3: the sales list holds a page of rows, and every sale is still reachable', () => {
  test('the list of the last 90 days never has more than 200 rows in the document', async ({ page, request }) => {
    const { total } = await salesPage(request, 'days=90');
    expect(total, 'the sales of the last 90 days in the sample data').toBeGreaterThan(MOST_ROWS);

    await page.goto('/sales');
    await expect(saleRows(page).first()).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1000);

    expect(await saleRows(page).count()).toBeLessThanOrEqual(MOST_ROWS);
  });

  test('the oldest sale of the last 7 days is reached by going through the pages or by scrolling the list', async ({ page, request }) => {
    test.setTimeout(90_000);
    const week = await salesPage(request, 'days=7&sort=date&dir=asc');
    expect(week.total, 'the sales of the last 7 days in the sample data').toBeGreaterThan(MOST_ROWS);
    const oldest = week.sales[0].number;

    await page.goto('/sales');
    await expect(saleRows(page).first()).toBeVisible({ timeout: 20_000 });
    await Promise.all([
      page.waitForResponse((response) => response.url().includes('/api/sales') && new URL(response.url()).searchParams.get('days') === '7'),
      page.getByRole('combobox', { name: 'Period' }).selectOption({ label: 'Last 7 days' }),
    ]);
    await page.waitForTimeout(500);

    const target = saleRows(page).filter({ hasText: oldest });
    for (let step = 0; step < 80 && (await target.count()) === 0; step += 1) {
      expect(await saleRows(page).count()).toBeLessThanOrEqual(MOST_ROWS);
      const next = page.getByRole('button', { name: 'Next' });
      if ((await next.count()) > 0 && (await next.isEnabled())) {
        const before = (await saleRows(page).first().textContent()) ?? '';
        await next.click();
        await expect(saleRows(page).first()).not.toHaveText(before);
      } else {
        await saleRows(page).last().scrollIntoViewIfNeeded();
        await table(page).hover();
        await page.mouse.wheel(0, 3000);
        await page.waitForTimeout(300);
      }
    }

    await expect(target).toHaveCount(1);
    expect(await saleRows(page).count()).toBeLessThanOrEqual(MOST_ROWS);
  });
});
