import type { Overview } from '../../lib/api/types';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { Avatar } from '../ui/Avatar';
import { BarRow } from '../ui/BarRow';
import { Panel } from '../ui/Panel';

/** The sellers with the highest revenue of the period, each with a bar against the first. */
export function TopSellers({ sellers, days }: { sellers: Overview['topSellers']; days: number }) {
  const top = sellers[0]?.revenueCents || 1;
  return (
    <Panel title="Top sellers" aside={<span className="text-[11px] text-muted">{days} days</span>}>
      {sellers.length === 0 ? (
        <p className="px-3.5 py-6 text-center text-muted">No sales in this period</p>
      ) : (
        <ol className="m-0 list-none p-0">
          {sellers.map((seller) => (
            <BarRow
              key={seller.sellerId}
              value={formatMoney(seller.revenueCents)}
              ratio={seller.revenueCents / top}
              label={
                <span className="flex min-w-0 items-center gap-2.5">
                  <Avatar name={seller.name} />
                  <span className="min-w-0">
                    <b className="font-semibold">{seller.name}</b>
                    <span className="block text-xs text-muted">
                      {seller.region} · {plural(seller.sales, 'sale', 'sales')}
                    </span>
                  </span>
                </span>
              }
            />
          ))}
        </ol>
      )}
    </Panel>
  );
}
