'use client';

import { useCallback, useEffect } from 'react';
import type { CustomerPage } from '../../lib/api/types';
import { useApiQuery, useSellers } from '../../lib/api/use-api-query';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { inRegion, toCustomerQuery, useCustomerFilters, type CustomerFilters } from '../../store/customer-filters';
import { Avatar } from '../ui/Avatar';
import { DataTable } from '../ui/DataTable';
import { FILL_COLUMN, FILL_SCROLL } from '../ui/fill';
import { ErrorPanel } from '../ui/ErrorPanel';
import { Pager } from '../ui/Pager';
import { SortButton } from '../ui/SortButton';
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

/** The customers: the search, the account owner, the table and the pager, 25 at a time. */
export function CustomerTable({ regionId }: { regionId?: number }) {
  const store = useCustomerFilters();
  const { setFilter, setPage, sortBy, forRegion } = store;
  // Filters chosen in another region are cleared at once, before the store catches up.
  const filters = inRegion(store, regionId);
  const { data: shown, error, loading, retry } = useApiQuery<CustomerPage>('/customers', toCustomerQuery(filters, regionId));
  const owners = useSellers(regionId);
  const onSearch = useCallback((text: string) => setFilter('q', text), [setFilter]);

  useEffect(() => {
    forRegion(regionId);
  }, [regionId, forRegion]);

  const sortOf = (column: CustomerFilters['sort']) => (filters.sort === column ? (filters.dir === 'asc' ? 'ascending' : 'descending') : 'none');

  return (
    <section className={`min-w-0 rounded-panel border border-border bg-raised ${FILL_COLUMN}`}>
      <CustomerSearch text={filters.q} owners={owners} ownerId={filters.ownerId} onSearch={onSearch} onOwner={(ownerId) => setFilter('ownerId', ownerId)} />
      {error ? (
        <div className="p-6 max-md:p-4">
          <ErrorPanel message={error} onRetry={retry} />
        </div>
      ) : shown ? (
        <div aria-busy={loading} className={`${FILL_COLUMN} lg:flex-1 ${loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}`}>
          <div className={FILL_SCROLL}>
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
                  header: <SortButton label="Customer" onClick={() => sortBy('name')} />,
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
                  header: <SortButton label="Last purchase" onClick={() => sortBy('lastPurchase')} />,
                  cell: (customer) => (customer.lastPurchase ? formatDay(customer.lastPurchase) : 'Never'),
                },
                { key: 'revenue', header: '12 months', align: 'right', cell: (customer) => formatMoney(customer.revenue12mCents) },
              ]}
            />
          </div>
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
