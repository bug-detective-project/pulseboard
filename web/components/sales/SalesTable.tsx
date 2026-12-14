'use client';

import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api/client';
import { ApiError, queryString } from '../../lib/api/errors';
import type { SalePage, SellerList } from '../../lib/api/types';
import { formatDay, formatShortDay, formatWhen } from '../../lib/format/dates';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { regionLabel } from '../../lib/regions';
import { TYPING_PAUSE_MS } from '../../lib/typing';
import { inRegion, toQuery, useSalesFilters, type SalesFilters } from '../../store/sales-filters';
import { buttonClass } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import { ErrorPanel } from '../ui/ErrorPanel';
import { FILL_COLUMN, FILL_PAGE, FILL_SCROLL } from '../ui/fill';
import { Icon } from '../ui/Icon';
import { Segmented } from '../ui/Segmented';
import { SortButton } from '../ui/SortButton';
import { StatusDot } from '../ui/StatusDot';

const PERIODS: { days: SalesFilters['days']; label: string }[] = [
  { days: 90, label: 'Last 90 days' },
  { days: 30, label: 'Last 30 days' },
  { days: 7, label: 'Last 7 days' },
  { days: 365, label: 'Last 12 months' },
];

/** The largest page the API gives. */
const ALL_AT_ONCE = 200;

const PICK = 'inline-flex h-9 items-center rounded-control border border-border bg-raised px-3 text-muted hover:bg-lifted';
const PICK_SELECT = 'h-full border-0 bg-transparent p-0 text-sm font-medium text-ink';

interface Result {
  key: string;
  page?: SalePage;
  error?: string;
}

/**
 * The Sales screen: the filters, the sales of a page, the pager and the export. The rows on screen
 * stay while the next ones load, so the table does not jump.
 */
export function SalesTable({ regionId }: { regionId?: number }) {
  const store = useSalesFilters();
  const { setFilter, sortBy, forRegion } = store;
  // Filters chosen in another region are cleared at once, before the store catches up.
  const filters = inRegion(store, regionId);
  const [text, setText] = useState(filters.q);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  const [shown, setShown] = useState<SalePage>();
  const [sellers, setSellers] = useState<SellerList['sellers']>([]);

  // The request as text: a new filter, page or attempt is a new key, and a new request.
  const queryKey = JSON.stringify(toQuery(filters, regionId));
  const key = `${queryKey}#${attempt}`;
  const loading = result?.key !== key;

  useEffect(() => {
    forRegion(regionId);
  }, [regionId, forRegion]);

  // The text is asked for when the typing stops.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (text.trim() !== useSalesFilters.getState().q) {
        setFilter('q', text.trim());
      }
    }, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text, setFilter]);

  useEffect(() => {
    let current = true;
    apiGet<SellerList>('/sellers', { regionId }).then(
      (list) => current && setSellers(list.sellers),
      () => current && setSellers([]),
    );
    return () => {
      current = false;
    };
  }, [regionId]);

  useEffect(() => {
    let current = true;
    const query = JSON.parse(queryKey);
    // Every sale of the period at once, so the list scrolls without waiting for another page.
    (async () => {
      const first = await apiGet<SalePage>('/sales', { ...query, page: 1, pageSize: ALL_AT_ONCE });
      const sales = [...first.sales];
      for (let page = 2; (page - 1) * ALL_AT_ONCE < first.total; page += 1) {
        sales.push(...(await apiGet<SalePage>('/sales', { ...query, page, pageSize: ALL_AT_ONCE })).sales);
      }
      return { ...first, sales };
    })().then(
      (page) => {
        if (current) {
          setResult({ key, page });
          setShown(page);
        }
      },
      (failure: unknown) => {
        if (current) {
          setResult({ key, error: failure instanceof ApiError ? failure.message : 'The sales could not be loaded.' });
        }
      },
    );
    return () => {
      current = false;
    };
  }, [key, queryKey]);

  const exportHref = `/api/sales.csv${queryString({ days: filters.days, sellerId: filters.sellerId, status: filters.status, q: filters.q, sort: filters.sort, dir: filters.dir, regionId })}`;
  const sortOf = (column: SalesFilters['sort']) => (filters.sort === column ? (filters.dir === 'asc' ? 'ascending' : 'descending') : 'none');

  return (
    <div className={FILL_PAGE}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>Sales</h1>
          <p className="mt-0.5 min-h-5 text-[13px] text-muted">
            {shown ? `${plural(shown.total, 'sale', 'sales')} from ${formatShortDay(shown.from)} to ${formatDay(shown.to)} · ${regionLabel(regionId)}` : 'Loading the sales…'}
          </p>
        </div>
        <a href={exportHref} download className={buttonClass()}>
          <Icon name="download" />
          Export CSV
        </a>
      </div>

      <section className={`min-w-0 rounded-panel border border-border bg-raised ${FILL_COLUMN}`}>
        <header className="flex min-h-14 flex-wrap items-center gap-2 border-b border-border px-6 py-3 max-md:px-4">
          <label className="relative block flex-[1_1_220px]">
            <span className="sr-only">Search sales</span>
            <Icon name="search" className="absolute top-2.5 left-3 size-4 text-muted" />
            <input
              type="search"
              aria-label="Search sales"
              placeholder="Order number or customer"
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="h-9 w-full rounded-control border border-border bg-surface pr-3 pl-9 text-sm placeholder:text-muted"
            />
          </label>
          <label className={PICK}>
            <span className="sr-only">Period</span>
            <select aria-label="Period" value={filters.days} onChange={(event) => setFilter('days', Number(event.target.value) as SalesFilters['days'])} className={PICK_SELECT}>
              {PERIODS.map((period) => (
                <option key={period.days} value={period.days}>
                  {period.label}
                </option>
              ))}
            </select>
          </label>
          <label className={PICK}>
            <span className="sr-only">Seller</span>
            <select
              aria-label="Seller"
              value={filters.sellerId ?? ''}
              onChange={(event) => setFilter('sellerId', event.target.value === '' ? undefined : Number(event.target.value))}
              className={PICK_SELECT}
            >
              <option value="">Every seller</option>
              {sellers.map((seller) => (
                <option key={seller.id} value={seller.id}>
                  {seller.name}
                </option>
              ))}
            </select>
          </label>
          <Segmented
            label="Status"
            value={filters.status ?? 'all'}
            onChange={(value) => setFilter('status', value === 'all' ? undefined : value)}
            options={[
              { value: 'all', label: 'All' },
              { value: 'paid', label: 'Paid' },
              { value: 'refunded', label: 'Refunded' },
            ]}
          />
        </header>

        {result?.error && result.key === key ? (
          <div className="p-6 max-md:p-4">
            <ErrorPanel message={result.error} onRetry={() => setAttempt((count) => count + 1)} />
          </div>
        ) : shown ? (
          <div aria-busy={loading} className={`${FILL_COLUMN} lg:flex-1 ${loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}`}>
            <div className={FILL_SCROLL}>
              <DataTable
                caption="Sales"
                rows={shown.sales}
                rowKey={(sale) => sale.id}
                empty="No sale matches these filters"
                columns={[
                  { key: 'order', header: 'Order', main: true, cell: (sale) => <b className="text-[13px] font-semibold tabular-nums">{sale.number}</b> },
                  {
                    key: 'date',
                    label: 'Date',
                    sort: sortOf('date'),
                    header: <SortButton label="Date" onClick={() => sortBy('date')} />,
                    cell: (sale) => formatWhen(sale.soldAt),
                  },
                  { key: 'customer', header: 'Customer', cell: (sale) => sale.customer.company },
                  { key: 'seller', header: 'Seller', cell: (sale) => sale.seller.name },
                  { key: 'items', header: 'Items', cell: (sale) => plural(sale.items, 'item', 'items') },
                  { key: 'status', header: 'Status', cell: (sale) => <StatusDot status={sale.status} /> },
                  {
                    key: 'total',
                    label: 'Total',
                    align: 'right',
                    sort: sortOf('total'),
                    header: <SortButton label="Total" onClick={() => sortBy('total')} />,
                    cell: (sale) => formatMoney(sale.totalCents),
                  },
                ]}
              />
            </div>
          </div>
        ) : (
          <div aria-busy="true" className="min-h-[420px]" />
        )}
      </section>
    </div>
  );
}
