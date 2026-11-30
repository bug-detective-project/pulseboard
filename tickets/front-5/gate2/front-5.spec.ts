import { expect, test } from '@playwright/test';
import { overview } from '../../../support/app.ts';

// A reader in Tokyo; the server of the QA runs in another time zone.
test.use({ timezoneId: 'Asia/Tokyo' });

const PORTLAND = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** An instant as the company writes it: "Dec 15, 2026, 9:57 AM", Portland's time. */
const portland = (instant: string) => PORTLAND.format(new Date(instant)).replace(/[  ]/g, ' ');

/** What React reports when the HTML of the server and the first render in the browser differ. */
const HYDRATION = /hydrat|#418|#423|#425/i;

test.describe('Ticket front-5: the times of the latest sales are the same on the server and in the browser', () => {
  test('a reader in Tokyo sees the latest sales at Portland\'s time, and the page hydrates with no error', async ({ page, request }) => {
    const { latest } = await overview(request, 30);
    expect(latest.length).toBeGreaterThan(0);
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && HYDRATION.test(message.text())) {
        problems.push(message.text());
      }
    });
    page.on('pageerror', (error) => {
      if (HYDRATION.test(error.message)) {
        problems.push(error.message);
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => new Date().getTimezoneOffset()), 'the browser is in Tokyo').toBe(-540);

    const rows = page.getByRole('table', { name: 'Latest sales' }).getByRole('row');
    for (const sale of latest) {
      await expect(rows.filter({ hasText: sale.customer }).filter({ hasText: portland(sale.soldAt) }).first()).toBeVisible();
    }
    expect(problems, 'hydration errors in the console').toEqual([]);
  });
});
