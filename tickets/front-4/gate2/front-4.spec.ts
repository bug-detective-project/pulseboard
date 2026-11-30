import { expect, test } from '@playwright/test';
import { scriptBytes } from '../../../support/measure.ts';

/**
 * The budget of script for the Settings page, in compressed bytes: without the chart library the
 * page asks for about 144,000; with it, about 258,000.
 */
const BUDGET = 170_000;

test.describe('Ticket front-4: pages without a chart do not download the chart library', () => {
  test('the scripts that /settings asks for stay within 170,000 bytes', async ({ page }) => {
    const bytes = await scriptBytes(page, '/settings');

    expect(bytes, `compressed bytes of script asked for by /settings: ${bytes}`).toBeLessThanOrEqual(BUDGET);
  });

  test('the overview still draws its chart of the days', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('img', { name: /^Sales by day from / })).toBeVisible({ timeout: 15_000 });
  });
});
