import { expect, test } from '@playwright/test';
import { dollars, overview } from '../../../support/app.ts';

// What the server sends, before any script runs: the browser of this test runs no JavaScript.
test.use({ javaScriptEnabled: false });

test.describe('Ticket front-1: the overview comes drawn from the server', () => {
  test('the first HTML of the overview already has the notice, the revenue of the 30 days and the latest sales', async ({ page, request }) => {
    const data = await overview(request, 30);
    expect(data.notice, 'the sample data has a notice on the app\'s day').not.toBeNull();
    expect(data.latest.length).toBeGreaterThan(0);

    await page.goto('/');

    await expect(page.getByText(data.notice!.title)).toBeVisible();
    await expect(page.getByText(dollars(data.revenueCents), { exact: true }).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(data.latest[0].customer, { exact: true }).filter({ visible: true }).first()).toBeVisible();
  });

  test('a period chosen in the address comes drawn as well', async ({ page, request }) => {
    const data = await overview(request, 7);

    await page.goto('/?days=7');

    await expect(page.getByText(dollars(data.revenueCents), { exact: true }).filter({ visible: true }).first()).toBeVisible();
  });
});
