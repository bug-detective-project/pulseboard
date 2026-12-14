import { beforeEach, describe, expect, it } from 'vitest';
import { useCustomerFilters, toCustomerQuery } from './customer-filters';
import { toQuery, useSalesFilters } from './sales-filters';

describe('the filters of the lists', () => {
  beforeEach(() => {
    useSalesFilters.getState().reset();
    useCustomerFilters.getState().reset();
  });

  it('a new filter goes back to the first page', () => {
    const sales = useSalesFilters.getState();
    sales.setPage(3);
    sales.setFilter('status', 'paid');
    expect(useSalesFilters.getState()).toMatchObject({ page: 1, status: 'paid' });

    sales.setPage(2);
    sales.setPageSize(200);
    expect(useSalesFilters.getState()).toMatchObject({ page: 1, pageSize: 200 });

    const customers = useCustomerFilters.getState();
    customers.setPage(4);
    customers.setFilter('q', 'jose');
    expect(useCustomerFilters.getState()).toMatchObject({ page: 1, q: 'jose' });
  });

  it('a new page keeps the filters', () => {
    const sales = useSalesFilters.getState();
    sales.setFilter('days', 30);
    sales.setFilter('sellerId', 7);
    sales.setPage(2);
    expect(useSalesFilters.getState()).toMatchObject({ page: 2, days: 30, sellerId: 7 });
  });

  it('sorting the same column again turns the order around', () => {
    const sales = useSalesFilters.getState();
    sales.sortBy('total');
    expect(useSalesFilters.getState()).toMatchObject({ sort: 'total', dir: 'desc' });
    useSalesFilters.getState().sortBy('total');
    expect(useSalesFilters.getState()).toMatchObject({ sort: 'total', dir: 'asc' });

    useCustomerFilters.getState().sortBy('lastPurchase');
    expect(useCustomerFilters.getState()).toMatchObject({ sort: 'lastPurchase', dir: 'desc' });
    useCustomerFilters.getState().sortBy('name');
    expect(useCustomerFilters.getState()).toMatchObject({ sort: 'name', dir: 'asc' });
  });

  it('builds the query with the region of the address', () => {
    expect(toQuery(useSalesFilters.getState(), 2)).toEqual({ page: 1, pageSize: 50, days: 90, sellerId: undefined, status: undefined, q: '', sort: 'date', dir: 'desc', regionId: 2 });
    expect(toCustomerQuery(useCustomerFilters.getState(), undefined)).toEqual({ page: 1, q: '', ownerId: undefined, sort: 'name', dir: 'asc', regionId: undefined });
  });
});
