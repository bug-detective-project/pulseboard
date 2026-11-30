import type { SellerRow } from './reports.dto';

/** The share of a part in a whole, in percent with one decimal: 57.7. */
export function sharePercent(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part * 1000) / whole) / 10;
}

/**
 * The paid sales of a period, added up by seller in one pass: how many, how much, the average
 * and the share of the revenue. The highest revenue first.
 */
export function groupBySeller(
  rows: { sellerId: number; totalCents: number }[],
  sellers: { id: number; name: string; region: string }[],
): SellerRow[] {
  const totals = new Map<number, { sales: number; revenueCents: number }>();
  let revenue = 0;
  for (const row of rows) {
    const seller = totals.get(row.sellerId) ?? { sales: 0, revenueCents: 0 };
    seller.sales += 1;
    seller.revenueCents += row.totalCents;
    totals.set(row.sellerId, seller);
    revenue += row.totalCents;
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
