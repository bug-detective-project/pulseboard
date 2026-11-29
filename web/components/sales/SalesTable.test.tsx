import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSalesFilters } from '../../store/sales-filters';
import { reply, unreachable } from '../../test/mock-api';
import { renderWithApi } from '../../test/render';
import { SalesTable } from './SalesTable';

const PAGE = {
  total: 10_412,
  page: 1,
  pageSize: 50,
  from: '2026-09-17',
  to: '2026-12-15',
  sales: [
    {
      id: 60_000,
      number: 'SO-160412',
      soldAt: '2026-12-15T17:42:00.000Z',
      customer: { id: 1, company: 'Café Añejo Roasters' },
      seller: { id: 12, name: 'José Ramírez', region: 'Mountain' },
      items: 1,
      status: 'paid',
      totalCents: 8400,
    },
    {
      id: 59_990,
      number: 'SO-160402',
      soldAt: '2026-12-14T21:30:00.000Z',
      customer: { id: 3, company: 'Brontë Bookkeeping' },
      seller: { id: 31, name: 'Renée Dubois', region: 'Northeast' },
      items: 2,
      status: 'refunded',
      totalCents: 6310,
    },
  ],
};

const SELLERS = { sellers: [{ id: 12, name: 'José Ramírez', region: 'Mountain' }, { id: 1, name: 'Marisol Vega', region: 'West' }] };

/** The requests for sales, as their parameters. */
function salesRequests(calls: URL[]) {
  return calls.filter((url) => url.pathname === '/api/sales').map((url) => Object.fromEntries(url.searchParams));
}

describe('SalesTable', () => {
  beforeEach(() => {
    useSalesFilters.getState().reset();
  });

  it('asks for the first 50 of the last 90 days', async () => {
    const { api } = renderWithApi(<SalesTable />, { '/api/sales': PAGE, '/api/sellers': SELLERS });

    expect(await screen.findByText('SO-160412')).toBeInTheDocument();
    // An empty text is left out of the request.
    expect(salesRequests(api.calls)).toEqual([{ page: '1', pageSize: '50', days: '90', sort: 'date', dir: 'desc' }]);
    expect(screen.getByText('10,412 sales from Sep 17 to Dec 15, 2026 · all regions')).toBeInTheDocument();
    expect(screen.getByText('Showing 1 to 50 of 10,412 · newest first')).toBeInTheDocument();
  });

  it('shows the rows with the status as a dot and a word', async () => {
    renderWithApi(<SalesTable />, { '/api/sales': PAGE, '/api/sellers': SELLERS });

    const first = (await screen.findByText('SO-160412')).closest('tr') as HTMLElement;
    expect(within(first).getByText('Dec 15, 2026, 9:42 AM')).toBeInTheDocument();
    expect(within(first).getByText('Café Añejo Roasters')).toBeInTheDocument();
    expect(within(first).getByText('1 item')).toBeInTheDocument();
    expect(within(first).getByText('Paid')).toBeInTheDocument();
    expect(within(first).getByText('$84.00')).toBeInTheDocument();
    const second = screen.getByText('SO-160402').closest('tr') as HTMLElement;
    expect(within(second).getByText('Refunded')).toBeInTheDocument();
    expect(within(second).getByText('2 items')).toBeInTheDocument();
  });

  it('asks again when the seller, the status or the text changes', async () => {
    const { api } = renderWithApi(<SalesTable regionId={2} />, { '/api/sales': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('SO-160412');

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Seller' }), 'José Ramírez');
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ sellerId: '12', regionId: '2' }));
    await userEvent.click(within(screen.getByRole('group', { name: 'Status' })).getByRole('button', { name: 'Refunded' }));
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ sellerId: '12', status: 'refunded' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search sales' }), 'anejo');
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ q: 'anejo', status: 'refunded', page: '1' }));
    // The text is asked for once, after the typing stops.
    expect(salesRequests(api.calls).filter((request) => request.q !== undefined)).toHaveLength(1);
    expect(api.calls.find((url) => url.pathname === '/api/sellers')?.searchParams.get('regionId')).toBe('2');
  });

  it('goes to the next page and to 100 rows a page', async () => {
    const { api } = renderWithApi(<SalesTable />, { '/api/sales': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('SO-160412');

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '2', pageSize: '50' }));
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '100 rows');
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '1', pageSize: '100' }));
  });

  it('sorts by total when its header is clicked', async () => {
    const { api } = renderWithApi(<SalesTable />, { '/api/sales': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('SO-160412');

    await userEvent.click(screen.getByRole('button', { name: 'Total' }));
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ sort: 'total', dir: 'desc' }));
    expect(screen.getByRole('columnheader', { name: 'Total' })).toHaveAttribute('aria-sort', 'descending');
    await userEvent.click(screen.getByRole('button', { name: 'Total' }));
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ sort: 'total', dir: 'asc' }));
  });

  it('a new region clears the seller and goes back to the first page', async () => {
    const { api, rerender } = renderWithApi(<SalesTable regionId={1} />, { '/api/sales': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('SO-160412');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Seller' }), 'Marisol Vega');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ sellerId: '1', page: '2', regionId: '1' }));

    rerender(<SalesTable regionId={2} />);

    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '1', regionId: '2' }));
    expect(salesRequests(api.calls).at(-1)).not.toHaveProperty('sellerId');
    expect(screen.getByRole('link', { name: 'Export CSV' }).getAttribute('href')).not.toContain('sellerId');
  });

  it('opens on the first page when it comes back with another region', async () => {
    useSalesFilters.setState({ region: 1, page: 3, sellerId: 1 });
    const { api } = renderWithApi(<SalesTable regionId={2} />, { '/api/sales': PAGE, '/api/sellers': SELLERS });

    await waitFor(() => expect(salesRequests(api.calls).at(-1)).toMatchObject({ page: '1', regionId: '2' }));
    expect(salesRequests(api.calls).at(-1)).not.toHaveProperty('sellerId');
  });

  it('the export link carries the filters', async () => {
    renderWithApi(<SalesTable regionId={4} />, { '/api/sales': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('SO-160412');

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Period' }), 'Last 30 days');
    await userEvent.click(within(screen.getByRole('group', { name: 'Status' })).getByRole('button', { name: 'Paid' }));

    expect(screen.getByRole('link', { name: 'Export CSV' })).toHaveAttribute('href', '/api/sales.csv?days=30&status=paid&sort=date&dir=desc&regionId=4');
  });

  it('says so when the sales cannot be loaded, and tries again', async () => {
    let calls = 0;
    renderWithApi(<SalesTable />, {
      '/api/sales': () => {
        calls += 1;
        return calls === 1 ? unreachable : PAGE;
      },
      '/api/sellers': SELLERS,
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('The API is not answering');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('SO-160412')).toBeInTheDocument();
  });

  it('shows the message of the API for a filter it refuses', async () => {
    renderWithApi(<SalesTable />, { '/api/sales': reply(422, { error: 'Check the highlighted fields', fields: { days: 'Choose 7, 30, 90 or 365 days' } }), '/api/sellers': SELLERS });
    expect(await screen.findByRole('alert')).toHaveTextContent('Check the highlighted fields');
  });

  it('says "No sale matches these filters"', async () => {
    renderWithApi(<SalesTable />, { '/api/sales': { ...PAGE, total: 0, sales: [] }, '/api/sellers': SELLERS });
    expect(await screen.findByText('No sale matches these filters')).toBeInTheDocument();
  });
});
