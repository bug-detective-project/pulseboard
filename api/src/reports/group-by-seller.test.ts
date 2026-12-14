import { describe, expect, it } from 'vitest';
import { groupBySeller } from './group-by-seller';

const SELLERS = [
  { id: 1, name: 'Marisol Vega', region: 'West' },
  { id: 2, name: 'José Ramírez', region: 'Mountain' },
  { id: 3, name: 'Zoë Lindqvist', region: 'Midwest' },
];

describe('groupBySeller', () => {
  it('adds each seller\'s sales and revenue', () => {
    const rows = [
      { sellerId: 1, totalCents: 10_000 },
      { sellerId: 2, totalCents: 5000 },
      { sellerId: 1, totalCents: 20_001 },
    ];

    expect(groupBySeller(rows, SELLERS)).toEqual([
      { sellerId: 1, name: 'Marisol Vega', region: 'West', sales: 2, revenueCents: 30_001, averageCents: 15_001, sharePercent: 85.7 },
      { sellerId: 2, name: 'José Ramírez', region: 'Mountain', sales: 1, revenueCents: 5000, averageCents: 5000, sharePercent: 14.3 },
    ]);
  });

  it('orders by revenue and gives the share of each', () => {
    const rows = [
      { sellerId: 3, totalCents: 100 },
      { sellerId: 1, totalCents: 600 },
      { sellerId: 2, totalCents: 300 },
    ];

    const grouped = groupBySeller(rows, SELLERS);

    expect(grouped.map((row) => [row.name, row.sharePercent])).toEqual([
      ['Marisol Vega', 60],
      ['José Ramírez', 30],
      ['Zoë Lindqvist', 10],
    ]);
  });

  it('gives an empty list for no rows', () => {
    expect(groupBySeller([], SELLERS)).toEqual([]);
  });
});
