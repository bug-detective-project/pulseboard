'use client';

import { useState } from 'react';
import type { SalesReport } from '../../lib/api/types';
import { formatCount } from '../../lib/format/plural';
import { Avatar } from '../ui/Avatar';
import { DataTable } from '../ui/DataTable';
import { Pager } from '../ui/Pager';
import { formatMoney } from './money';

const PAGE_SIZE = 8;
const TOTAL_CELL = 'px-3.5 py-[9px] text-[13.5px] max-lg:flex max-lg:justify-between max-lg:px-0 max-lg:py-0.5 max-lg:before:label max-lg:before:text-[10px] max-lg:before:content-[attr(data-label)]';

/**
 * The sellers of the report, 8 at a time, the highest revenue first. The row of all sellers stays
 * under every page, and adds up to the revenue of the indicators.
 */
export function SellerTable({ report }: { report: SalesReport }) {
  const [page, setPage] = useState(1);
  const rows = report.bySeller.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const sellers = report.bySeller.length;
  return (
    <>
      <DataTable
        caption="Revenue by seller"
        rows={rows}
        rowKey={(row) => row.sellerId}
        empty="No sales in this period"
        columns={[
          {
            key: 'seller',
            header: 'Seller',
            main: true,
            cell: (row) => (
              <span className="flex min-w-0 items-center gap-2.5">
                <Avatar name={row.name} />
                <b className="font-semibold">{row.name}</b>
              </span>
            ),
          },
          { key: 'region', header: 'Region', cell: (row) => row.region },
          { key: 'sales', header: 'Sales', align: 'right', cell: (row) => formatCount(row.sales) },
          { key: 'revenue', header: 'Revenue', align: 'right', cell: (row) => formatMoney(row.revenueCents) },
          { key: 'average', header: 'Average', align: 'right', cell: (row) => formatMoney(row.averageCents) },
          { key: 'share', header: 'Share', align: 'right', cell: (row) => `${row.sharePercent.toFixed(1)}%` },
        ]}
        footer={
          <tr className="max-lg:block max-lg:px-3.5 max-lg:py-2.5">
            <td className={`${TOTAL_CELL} max-lg:before:content-none`}>{sellers === 0 ? 'All sellers' : `All ${sellers} sellers`}</td>
            <td data-label="Regions" className={TOTAL_CELL}>
              {report.byRegion.length === 1 ? '1 region' : `${report.byRegion.length} regions`}
            </td>
            <td data-label="Sales" className={`${TOTAL_CELL} text-right tabular-nums`}>
              {formatCount(report.sales)}
            </td>
            <td data-label="Revenue" className={`${TOTAL_CELL} text-right tabular-nums`}>
              {formatMoney(report.revenueCents)}
            </td>
            <td data-label="Average" className={`${TOTAL_CELL} text-right tabular-nums`}>
              {formatMoney(report.averageCents)}
            </td>
            <td data-label="Share" className={`${TOTAL_CELL} text-right tabular-nums`}>
              {report.sales === 0 ? '0%' : '100%'}
            </td>
          </tr>
        }
      />
      {sellers > PAGE_SIZE && <Pager page={page} pageSize={PAGE_SIZE} total={sellers} note="highest revenue first" onPage={setPage} />}
    </>
  );
}
