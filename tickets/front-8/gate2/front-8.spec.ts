import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { dollars, overview } from '../../../support/app.ts';

// The narrowest screen PulseBoard supports.
const WIDTH = 375;
test.use({ viewport: { width: WIDTH, height: 812 } });

const COUNT = new Intl.NumberFormat('en-US');

/** The texts whose colours do not reach the contrast WCAG AA asks for, as axe finds them. */
async function lowContrast(page: Page): Promise<string[]> {
  const result = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  return result.violations.flatMap((violation) => violation.nodes.map((node) => `${node.target.join(' ')}: ${node.failureSummary ?? ''}`));
}

test.describe('Ticket front-8: PulseBoard is readable on a phone', () => {
  for (const path of ['/', '/sales', '/customers', '/reports']) {
    test(`${path} does not scroll sideways at 375 px, and its text has enough contrast`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState('networkidle');

      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width, `the width of ${path}`).toBeLessThanOrEqual(WIDTH);
      expect(await lowContrast(page)).toEqual([]);
    });
  }

  test('every indicator of the overview fits the screen', async ({ page, request }) => {
    const data = await overview(request, 30);
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    for (const text of [dollars(data.revenueCents), COUNT.format(data.sales), dollars(data.averageCents), 'December goal']) {
      // The overview streams in after the page's fallback and is revealed a moment later: measure it once shown.
      const element = page.getByText(text, { exact: true }).first();
      await expect(element).toBeVisible();
      const box = await element.boundingBox();
      expect(box, `${text} is on the page`).not.toBeNull();
      expect(box!.x, `${text} starts inside the screen`).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width, `${text} ends inside the screen`).toBeLessThanOrEqual(WIDTH);
    }
  });
});
