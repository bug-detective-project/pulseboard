'use client';

import { useEffect, useRef, useState } from 'react';
import { apiGet } from '../../lib/api/client';
import { ApiError, queryString } from '../../lib/api/errors';
import type { SalePage, SellerList } from '../../lib/api/types';
import { formatDay, formatShortDay, formatWhen } from '../../lib/format/dates';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { REGIONS } from '../../lib/regions';
import { toQuery, useSalesFilters, type SalesFilters } from '../../store/sales-filters';
import { buttonClass } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import { ErrorPanel } from '../ui/ErrorPanel';
import { Icon } from '../ui/Icon';
import { Pager } from '../ui/Pager';
import { Segmented } from '../ui/Segmented';
import { StatusDot } from '../ui/StatusDot';

const PERIODS: { days: SalesFilters['days']; label: string }[] = [
  { days: 90, label: 'Last 90 days' },
  { days: 30, label: 'Last 30 days' },
  { days: 7, label: 'Last 7 days' },
  { days: 365, label: 'Last 12 months' },
];

const ORDER = {
  'date-desc': 'newest first',
  'date-asc': 'oldest first',
  'total-desc': 'highest first',
  'total-asc': 'lowest first',
};

const PICK = 'inline-flex h-8 items-center rounded-panel border border-border-strong bg-raised px-2 text-muted';
const PICK_SELECT = 'h-full border-0 bg-transparent p-0 text-xs font-semibold text-ink';
const SORT_BUTTON = 'inline-flex cursor-pointer items-center gap-1.5 uppercase';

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
  const filters = useSalesFilters();
  const { setFilter, setPage, setPageSize, sortBy } = filters;
  const [text, setText] = useState(filters.q);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  const [shown, setShown] = useState<SalePage>();
  const [sellers, setSellers] = useState<SellerList['sellers']>([]);
  const regionRef = useRef(regionId);

  // The request as text: a new filter, page or attempt is a new key, and a new request.
  const queryKey = JSON.stringify(toQuery(filters, regionId));
  const key = `${queryKey}#${attempt}`;
  const loading = result?.key !== key;

  // Another region: back to the first page.
  useEffect(() => {
    if (regionRef.current !== regionId) {
      regionRef.current = regionId;
      setPage(1);
    }
  }, [regionId, setPage]);

  // The text is asked for 250 ms after the typing stops.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (text.trim() !== useSalesFilters.getState().q) {
        setFilter('q', text.trim());
      }
    }, 250);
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
    apiGet<SalePage>('/sales', JSON.parse(queryKey)).then(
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

  const regionName = REGIONS.find((known) => known.id === regionId)?.name ?? 'all regions';
  const exportHref = `/api/sales.csv${queryString({ days: filters.days, sellerId: filters.sellerId, status: filters.status, q: filters.q, sort: filters.sort, dir: filters.dir, regionId })}`;
  const sortOf = (column: SalesFilters['sort']) => (filters.sort === column ? (filters.dir === 'asc' ? 'ascending' : 'descending') : 'none');

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>Sales</h1>
          <p className="mt-0.5 min-h-5 text-[13px] text-muted">
            {shown ? `${plural(shown.total, 'sale', 'sales')} from ${formatShortDay(shown.from)} to ${formatDay(shown.to)} · ${regionName}` : 'Loading the sales…'}
          </p>
        </div>
        <a href={exportHref} download className={buttonClass()}>
          <Icon name="download" />
          Export CSV
        </a>
      </div>

      <section className="min-w-0 rounded-panel border border-border bg-raised">
        <header className="flex min-h-10 flex-wrap items-center gap-2 border-b border-border bg-sunken/50 px-3.5 py-[5px]">
          <label className="relative block flex-[1_1_220px]">
            <span className="sr-only">Search sales</span>
            <Icon name="search" className="absolute top-2 left-[9px] size-4 text-muted" />
            <input
              type="search"
              aria-label="Search sales"
              placeholder="Order number or customer"
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="h-8 w-full rounded-panel border border-border-strong bg-surface pr-2.5 pl-8 text-[13px]"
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
          <div className="p-3.5">
            <ErrorPanel message={result.error} onRetry={() => setAttempt((count) => count + 1)} />
          </div>
        ) : shown ? (
          <div aria-busy={loading} className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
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
                  header: (
                    <button type="button" onClick={() => sortBy('date')} className={SORT_BUTTON}>
                      Date
                      <Icon name="sort" className="size-3" />
                    </button>
                  ),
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
                  header: (
                    <button type="button" onClick={() => sortBy('total')} className={SORT_BUTTON}>
                      Total
                      <Icon name="sort" className="size-3" />
                    </button>
                  ),
                  cell: (sale) => formatMoney(sale.totalCents),
                },
              ]}
            />
            <Pager
              page={filters.page}
              pageSize={filters.pageSize}
              total={shown.total}
              note={ORDER[`${filters.sort}-${filters.dir}`]}
              onPage={setPage}
              onPageSize={(size) => setPageSize(size as SalesFilters['pageSize'])}
            />
          </div>
        ) : (
          <div aria-busy="true" className="min-h-[420px]" />
        )}
      </section>
    </>
  );
}
