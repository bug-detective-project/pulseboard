'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiGet } from '../../lib/api/client';
import { ApiError } from '../../lib/api/errors';
import type { CustomerPage, SellerList } from '../../lib/api/types';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { inRegion, toCustomerQuery, useCustomerFilters, type CustomerFilters } from '../../store/customer-filters';
import { Avatar } from '../ui/Avatar';
import { DataTable } from '../ui/DataTable';
import { ErrorPanel } from '../ui/ErrorPanel';
import { Icon } from '../ui/Icon';
import { Pager } from '../ui/Pager';
import { CustomerSearch } from './CustomerSearch';

const PURCHASE_DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });

/** The day of a purchase, "Dec 15, 2026". */
function formatDay(day: string): string {
  return PURCHASE_DAY.format(new Date(`${day}T12:00:00Z`));
}

const ORDER = {
  'name-asc': 'by name',
  'name-desc': 'by name, Z to A',
  'lastPurchase-desc': 'most recent purchase first',
  'lastPurchase-asc': 'oldest purchase first',
};

const SORT_BUTTON = 'inline-flex cursor-pointer items-center gap-1.5 uppercase';

interface Result {
  key: string;
  page?: CustomerPage;
  error?: string;
}

/** The customers: the search, the account owner, the table and the pager, 25 at a time. */
export function CustomerTable({ regionId }: { regionId?: number }) {
  const store = useCustomerFilters();
  const { setFilter, setPage, sortBy, forRegion } = store;
  // Filters chosen in another region are cleared at once, before the store catches up.
  const filters = inRegion(store, regionId);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>();
  const [shown, setShown] = useState<CustomerPage>();
  const [owners, setOwners] = useState<SellerList['sellers']>([]);

  const queryKey = JSON.stringify(toCustomerQuery(filters, regionId));
  const key = `${queryKey}#${attempt}`;
  const loading = result?.key !== key;
  const onSearch = useCallback((text: string) => setFilter('q', text), [setFilter]);

  useEffect(() => {
    forRegion(regionId);
  }, [regionId, forRegion]);

  useEffect(() => {
    let current = true;
    apiGet<SellerList>('/sellers', { regionId }).then(
      (list) => current && setOwners(list.sellers),
      () => current && setOwners([]),
    );
    return () => {
      current = false;
    };
  }, [regionId]);

  useEffect(() => {
    let current = true;
    apiGet<CustomerPage>('/customers', JSON.parse(queryKey)).then(
      (page) => {
        if (current) {
          setResult({ key, page });
          setShown(page);
        }
      },
      (failure: unknown) => {
        if (current) {
          setResult({ key, error: failure instanceof ApiError ? failure.message : 'The customers could not be loaded.' });
        }
      },
    );
    return () => {
      current = false;
    };
  }, [key, queryKey]);

  const sortOf = (column: CustomerFilters['sort']) => (filters.sort === column ? (filters.dir === 'asc' ? 'ascending' : 'descending') : 'none');

  return (
    <section className="min-w-0 rounded-panel border border-border bg-raised">
      <CustomerSearch text={filters.q} owners={owners} ownerId={filters.ownerId} onSearch={onSearch} onOwner={(ownerId) => setFilter('ownerId', ownerId)} />
      {result?.error && result.key === key ? (
        <div className="p-3.5">
          <ErrorPanel message={result.error} onRetry={() => setAttempt((count) => count + 1)} />
        </div>
      ) : shown ? (
        <div aria-busy={loading} className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <DataTable
            caption="Customers"
            rows={shown.customers}
            rowKey={(customer) => customer.id}
            empty="No customer matches"
            columns={[
              {
                key: 'customer',
                label: 'Customer',
                main: true,
                sort: sortOf('name'),
                header: (
                  <button type="button" onClick={() => sortBy('name')} className={SORT_BUTTON}>
                    Customer
                    <Icon name="sort" className="size-3" />
                  </button>
                ),
                cell: (customer) => (
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={customer.company} />
                    <span className="min-w-0">
                      <b className="font-semibold">{customer.company}</b>
                      <span className="block text-xs text-muted">{customer.contact}</span>
                    </span>
                  </span>
                ),
              },
              { key: 'city', header: 'City', cell: (customer) => `${customer.city}, ${customer.state}` },
              { key: 'owner', header: 'Account owner', cell: (customer) => customer.owner.name },
              { key: 'sales', header: 'Sales', align: 'right', cell: (customer) => customer.sales12m },
              {
                key: 'lastPurchase',
                label: 'Last purchase',
                sort: sortOf('lastPurchase'),
                header: (
                  <button type="button" onClick={() => sortBy('lastPurchase')} className={SORT_BUTTON}>
                    Last purchase
                    <Icon name="sort" className="size-3" />
                  </button>
                ),
                cell: (customer) => (customer.lastPurchase ? formatDay(customer.lastPurchase) : 'Never'),
              },
              { key: 'revenue', header: '12 months', align: 'right', cell: (customer) => formatMoney(customer.revenue12mCents) },
            ]}
          />
          <Pager
            page={filters.page}
            pageSize={shown.pageSize}
            total={shown.total}
            note={ORDER[`${filters.sort}-${filters.dir}`]}
            summary={filters.q ? `${plural(shown.total, 'customer', 'customers')} ${shown.total === 1 ? 'matches' : 'match'} "${filters.q}"` : undefined}
            onPage={setPage}
          />
        </div>
      ) : (
        <div aria-busy="true" className="min-h-[420px]" />
      )}
    </section>
  );
}
