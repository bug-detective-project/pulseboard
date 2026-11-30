import { expect, test } from '@playwright/test';
import { API_URL } from '../../../support/app.ts';
import { paidBySeller } from '../../../support/database.ts';
import { bestOf } from '../../../support/measure.ts';

/** The limit for the report of all time, the whole request: the one-pass grouping answers in tens of milliseconds; a loop inside the loop, in seconds. */
const LIMIT_MS = 1000;

/** A timed run gives up here: past it, the run is too slow anyway, and the QA keeps its time. */
const GIVE_UP_MS = 2000;

const ALL_TIME = `${API_URL}/api/reports/sales?period=all`;

interface SellerRow {
  sellerId: number;
  sales: number;
  revenueCents: number;
}

test.describe('Ticket back-3: the report by seller of all time answers in under a second', () => {
  test('the report of all time adds up every paid sale by seller, as the database has them', async ({ request }) => {
    test.setTimeout(60_000);
    const response = await request.get(ALL_TIME, { timeout: 50_000 });
    expect(response.ok()).toBe(true);
    const answer = (await response.json()) as { revenueCents: number; sales: number; bySeller: SellerRow[] };
    const database = await paidBySeller();

    expect(answer.bySeller).toHaveLength(database.size);
    for (const row of answer.bySeller) {
      expect({ sellerId: row.sellerId, sales: row.sales, revenueCents: row.revenueCents }).toEqual({ sellerId: row.sellerId, ...database.get(row.sellerId) });
    }
    expect(answer.sales).toBe(answer.bySeller.reduce((sum, row) => sum + row.sales, 0));
    expect(answer.revenueCents).toBe(answer.bySeller.reduce((sum, row) => sum + row.revenueCents, 0));
  });

  test('GET /api/reports/sales?period=all answers in under 1 second, the best of three after a warm-up', async ({ request }) => {
    test.setTimeout(60_000);
    const once = async () => {
      try {
        await request.get(ALL_TIME, { timeout: GIVE_UP_MS });
      } catch {
        // Gave up: this run took at least GIVE_UP_MS.
      }
    };

    const best = await bestOf(3, once);

    expect(Math.round(best), `the best of three runs, in milliseconds: ${Math.round(best)}`).toBeLessThan(LIMIT_MS);
  });
});
