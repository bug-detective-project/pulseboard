import { expect, test } from '@playwright/test';
import { overview } from '../../../support/app.ts';
import { layoutShift } from '../../../support/measure.ts';

// Lighthouse's phone window.
test.use({ viewport: { width: 412, height: 823 } });

/**
 * The limit for the layout shift of one load: the overview whose notice comes with the page
 * measures 0 here; a notice that lands later and pushes the panels down measures about 0.06.
 */
const LIMIT = 0.01;

test.describe('Ticket front-2: nothing moves while the overview loads', () => {
  test('the layout of the overview does not shift on any of three loads, on a slow network', async ({ page, request }) => {
    test.setTimeout(60_000);
    const data = await overview(request, 30);
    expect(data.notice, 'the sample data has a notice on the app\'s day').not.toBeNull();

    // A slow network: whatever the browser asks the API for answers one second late.
    await page.route('**/api/**', async (route) => {
      await new Promise((done) => setTimeout(done, 1000));
      await route.continue();
    });

    const shifts: number[] = [];
    for (let load = 0; load < 3; load += 1) {
      await page.goto('/');
      shifts.push(await layoutShift(page));
    }

    expect(Math.max(...shifts), `the layout shift of each load: ${shifts.map((shift) => shift.toFixed(4)).join(', ')}`).toBeLessThan(LIMIT);
    await expect(page.getByRole('status')).toBeVisible();
    await expect(page.getByRole('status')).toContainText(data.notice!.title);
  });
});
