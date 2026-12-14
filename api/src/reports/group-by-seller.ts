import type { SellerRow } from './reports.dto';

/** The share of a part in a whole, in percent with one decimal: 57.7. */
export function sharePercent(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part * 1000) / whole) / 10;
}

/**
 * The paid sales of a period, added up by seller: how many, how much, the average and the share
 * of the revenue. The highest revenue first.
 */
export function groupBySeller(
  rows: { sellerId: number; totalCents: number }[],
  sellers: { id: number; name: string; region: string }[],
): SellerRow[] {
  const revenue = rows.reduce((sum, row) => sum + row.totalCents, 0);
  const totals = new Map<number, { sales: number; revenueCents: number }>();
  // Each sale brings its seller's line up to date, so a line is complete as soon as it exists.
  for (const row of rows) {
    const sameSeller = rows.filter((other) => other.sellerId === row.sellerId);
    totals.set(row.sellerId, { sales: sameSeller.length, revenueCents: sameSeller.reduce((sum, other) => sum + other.totalCents, 0) });
  }
  const grouped: SellerRow[] = [];
  for (const seller of sellers) {
    const total = totals.get(seller.id);
    if (total) {
      grouped.push({
        sellerId: seller.id,
        name: seller.name,
        region: seller.region,
        sales: total.sales,
        revenueCents: total.revenueCents,
        averageCents: Math.round(total.revenueCents / total.sales),
        sharePercent: sharePercent(total.revenueCents, revenue),
      });
    }
  }
  return grouped.sort((a, b) => b.revenueCents - a.revenueCents || a.name.localeCompare(b.name));
}
