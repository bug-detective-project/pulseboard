import { expect, test } from '@playwright/test';
import { report } from '../../../support/app.ts';
import { monthInDatabase } from '../../../support/database.ts';
import { blocksRead } from '../../../support/measure.ts';

/**
 * The most blocks of 8 kB that all the queries of one monthly report may read: reading only the
 * month's part of the table costs about 100; reading the whole table for each query, about 1,500.
 */
const LIMIT = 300;

test.describe('Ticket back-2: the monthly report reads only its month', () => {
  test('GET /api/reports/sales?period=2026-11 reads fewer than 300 blocks in all its queries', async ({ request }) => {
    const november = () => report(request, '2026-11');
    await november();

    const blocks = await blocksRead(november);

    expect(blocks, `blocks read by the report of November: ${blocks}`).toBeLessThan(LIMIT);
  });

  test('the report of November still counts the month\'s paid sales and refunds, as the database has them', async ({ request }) => {
    const answer = await report(request, '2026-11');
    const database = await monthInDatabase('2026-11');

    expect(answer.from).toBe('2026-11-01');
    expect(answer.to).toBe('2026-11-30');
    expect(answer.revenueCents).toBe(database.paidCents);
    expect(answer.sales).toBe(database.paidSales);
    expect(answer.refundedCents).toBe(database.refundedCents);
    expect(answer.refundedSales).toBe(database.refundedSales);
  });
});
