import type { Overview } from '../../lib/api/types';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { Avatar } from '../ui/Avatar';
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
            <li key={seller.sellerId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 border-b border-border px-3.5 py-2.5 last:border-b-0">
              <span className="flex min-w-0 items-center gap-2.5">
                <Avatar name={seller.name} />
                <span className="min-w-0">
                  <b className="font-semibold">{seller.name}</b>
                  <span className="block text-xs text-muted">
                    {seller.region} · {plural(seller.sales, 'sale', 'sales')}
                  </span>
                </span>
              </span>
              <b className="font-semibold tabular-nums">{formatMoney(seller.revenueCents)}</b>
              <span className="col-span-full h-[3px] bg-sunken">
                <i className="block h-full bg-chart" style={{ width: `${(seller.revenueCents / top) * 100}%` }} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
