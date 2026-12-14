import { expect, test } from '@playwright/test';
import { currentGoal, dollars } from '../../../support/app.ts';
import { withoutGoal } from '../../../support/database.ts';
import { scriptBytes } from '../../../support/measure.ts';

/** The budget of the overview with the card: at most this many compressed bytes of script (about 260,000 without it). */
const SCRIPT_BUDGET = 275_000;

/** And at most this many requests from the browser to the API while it loads (none without it). */
const REQUEST_BUDGET = 1;

test.describe('Ticket front-9: the goal card on the overview, within the budget', () => {
  test('the card shows the percent of the goal, the amounts, a gauge and the pace of the month', async ({ page, request }) => {
    const goal = await currentGoal(request);
    expect(goal.goalCents, 'the sample data has a goal for December').toBeGreaterThan(0);
    const percent = Math.round((goal.revenueCents / goal.goalCents) * 100);
    const pace = Math.round((goal.dayOfMonth / goal.daysInMonth) * 100);

    await page.goto('/');

    await expect(page.getByText('December goal', { exact: true })).toBeVisible();
    await expect(page.getByText(`${percent}%`, { exact: true }).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(`${dollars(goal.revenueCents)} of ${dollars(goal.goalCents)}`, { exact: true })).toBeVisible();
    await expect(page.getByLabel(`${percent}% of the goal, with ${pace}% of the month gone`, { exact: true })).toBeVisible();
    await expect(page.getByText(`${percent >= pace ? 'On pace' : 'Behind'}: ${pace}% of the month is gone`, { exact: true })).toBeVisible();
  });

  test('with a region chosen, the card says the goal is the company\'s', async ({ page, request }) => {
    const goal = await currentGoal(request);

    await page.goto('/?region=2');

    await expect(page.getByText('December company goal', { exact: true })).toBeVisible();
    await expect(page.getByText(`${dollars(goal.revenueCents)} of ${dollars(goal.goalCents)} · all regions`, { exact: true })).toBeVisible();
  });

  test('the overview stays within its budget: one request to the API at most, and 275,000 bytes of script', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (sent) => {
      if (new URL(sent.url()).pathname.startsWith('/api/')) {
        requests.push(sent.url());
      }
    });
    await page.goto('/');
    await expect(page.getByRole('img', { name: /^Sales by day from / })).toBeVisible({ timeout: 15_000 });
    await page.waitForLoadState('networkidle');
    expect(requests.length, `requests to the API while the overview loads: ${requests.join(', ')}`).toBeLessThanOrEqual(REQUEST_BUDGET);

    const bytes = await scriptBytes(page, '/');
    expect(bytes, `compressed bytes of script asked for by the overview: ${bytes}`).toBeLessThanOrEqual(SCRIPT_BUDGET);
  });

  test('a month with no goal shows "Not set" and the way to Settings', async ({ page, request }) => {
    const goal = await currentGoal(request);

    await withoutGoal(goal.month, async () => {
      await page.goto('/');

      await expect(page.getByText('Not set', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Set the goal in Settings' })).toHaveAttribute('href', '/settings');
    });
    expect((await currentGoal(request)).goalCents, 'the goal is back after the check').toBe(goal.goalCents);
  });
});
