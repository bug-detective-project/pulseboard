import { describe, expect, it } from 'vitest';
import { groupBySeller } from './group-by-seller';

describe('groupBySeller, on two years of sales', () => {
  it('groups 60,000 rows of 40 sellers in under 100 ms', () => {
    const sellers = Array.from({ length: 40 }, (_, index) => ({ id: index + 1, name: `Seller ${index + 1}`, region: 'West' }));
    const rows = Array.from({ length: 60_000 }, (_, index) => ({ sellerId: (index % 40) + 1, totalCents: 1000 + (index % 997) }));

    const started = performance.now();
    const grouped = groupBySeller(rows, sellers);
    const elapsed = performance.now() - started;

    expect(grouped).toHaveLength(40);
    expect(grouped.reduce((sum, row) => sum + row.sales, 0)).toBe(60_000);
    expect(grouped.reduce((sum, row) => sum + row.revenueCents, 0)).toBe(rows.reduce((sum, row) => sum + row.totalCents, 0));
    expect(elapsed).toBeLessThan(100);
  }, 60_000);
});
