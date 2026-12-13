import Link from 'next/link';
import type { Overview } from '../../lib/api/types';
import { formatWhen } from '../../lib/format/dates';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { buttonClass } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import { Panel } from '../ui/Panel';

/** The five latest paid sales, and the way to all of them. */
export function LatestSales({ sales, region }: { sales: Overview['latest']; region?: number }) {
  return (
    <Panel
      title="Latest sales"
      aside={
        <Link href={region ? `/sales?region=${region}` : '/sales'} prefetch={false} className={buttonClass({ size: 'sm' })}>
          See all
        </Link>
      }
    >
      <DataTable
        caption="Latest sales"
        rows={sales}
        rowKey={(sale) => sale.id}
        empty="No sales in this period"
        columns={[
          { key: 'customer', header: 'Customer', main: true, cell: (sale) => <b className="font-semibold">{sale.customer}</b> },
          { key: 'seller', header: 'Seller', cell: (sale) => sale.seller },
          { key: 'items', header: 'Items', cell: (sale) => plural(sale.items, 'item', 'items') },
          { key: 'when', header: 'When', cell: (sale) => <span className="font-mono text-[13px]">{formatWhen(sale.soldAt)}</span> },
          { key: 'total', header: 'Total', align: 'right', cell: (sale) => formatMoney(sale.totalCents) },
        ]}
      />
    </Panel>
  );
}
