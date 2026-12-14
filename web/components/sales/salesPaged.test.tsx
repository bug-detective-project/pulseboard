import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSalesFilters } from '../../store/sales-filters';
import { renderWithApi } from '../../test/render';
import { SalesTable } from './SalesTable';

const SALE = {
  soldAt: '2026-12-15T17:42:00.000Z',
  customer: { id: 1, company: 'Café Añejo Roasters' },
  seller: { id: 12, name: 'José Ramírez', region: 'Mountain' },
  items: 1,
  status: 'paid',
  totalCents: 8400,
};

/** The fake API's sales: 10,412 in the period, and two rows on any page, numbered by their page. */
function salesPage(url: URL) {
  const page = Number(url.searchParams.get('page'));
  const pageSize = Number(url.searchParams.get('pageSize'));
  return {
    total: 10_412,
    page,
    pageSize,
    from: '2026-09-17',
    to: '2026-12-15',
    sales: [0, 1].map((row) => ({ ...SALE, id: page * 10 + row, number: `SO-${page}-${row}` })),
  };
}

const SELLERS = { sellers: [{ id: 12, name: 'José Ramírez', region: 'Mountain' }, { id: 1, name: 'Marisol Vega', region: 'West' }] };

/** The requests for sales, as their parameters. */
function salesRequests(calls: URL[]) {
  return calls.filter((url) => url.pathname === '/api/sales').map((url) => Object.fromEntries(url.searchParams));
}

describe('the sales list, a page at a time', () => {
  beforeEach(() => {
    useSalesFilters.getState().reset();
  });

  it('asks only for the first 50 of the last 90 days, and says where they are in the list', async () => {
    const { api } = renderWithApi(<SalesTable />, { '/api/sales': salesPage, '/api/sellers': SELLERS });

    expect(await screen.findByText('SO-1-0')).toBeInTheDocument();
    expect(salesRequests(api.calls)).toEqual([{ page: '1', pageSize: '50', days: '90', sort: 'date', dir: 'desc' }]);
    expect(within(screen.getByRole('table', { name: 'Sales' })).getAllByRole('row')).toHaveLength(3);
    expect(screen.getByText('Showing 1 to 50 of 10,412 · newest first')).toBeInTheDocument();
  });

  it('goes to the next page and to 100 rows a page', async () => {
    const { api } = renderWithApi(<SalesTable />, { '/api/sales': salesPage, '/api/sellers': SELLERS });
    await screen.findByText('SO-1-0');

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('SO-2-0')).toBeInTheDocument();
    expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '2', pageSize: '50' });
    expect(screen.queryByText('SO-1-0')).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '100 rows');
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '1', pageSize: '100' }));
  });

  it('a new region goes back to the first page', async () => {
    const { api, rerender } = renderWithApi(<SalesTable regionId={1} />, { '/api/sales': salesPage, '/api/sellers': SELLERS });
    await screen.findByText('SO-1-0');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '2', regionId: '1' }));

    rerender(<SalesTable regionId={2} />);

    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '1', regionId: '2' }));
  });
});
