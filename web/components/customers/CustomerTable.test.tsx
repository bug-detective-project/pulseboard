import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCustomerFilters } from '../../store/customer-filters';
import { unreachable } from '../../test/mock-api';
import { renderWithApi } from '../../test/render';
import { CustomerTable } from './CustomerTable';

const CUSTOMERS = [
  {
    id: 1,
    company: 'Café Añejo Roasters',
    contact: 'José Álvarez',
    city: 'Santa Fe',
    state: 'NM',
    owner: { id: 12, name: 'José Ramírez' },
    sales12m: 63,
    lastPurchase: '2026-12-15',
    revenue12mCents: 941_270,
  },
  {
    id: 7,
    company: 'Blue Mesa Brewing',
    contact: 'Jose Martinez',
    city: 'Albuquerque',
    state: 'NM',
    owner: { id: 12, name: 'José Ramírez' },
    sales12m: 0,
    lastPurchase: null,
    revenue12mCents: 0,
  },
];

const PAGE = { total: 2000, page: 1, pageSize: 25, customers: CUSTOMERS };
const SELLERS = { sellers: [{ id: 12, name: 'José Ramírez', region: 'Mountain' }, { id: 1, name: 'Marisol Vega', region: 'West' }] };

function customerRequests(calls: URL[]) {
  return calls.filter((url) => url.pathname === '/api/customers').map((url) => Object.fromEntries(url.searchParams));
}

describe('CustomerTable', () => {
  beforeEach(() => {
    useCustomerFilters.getState().reset();
  });

  it('searches after the typing stops', async () => {
    const { api } = renderWithApi(<CustomerTable />, {
      '/api/customers': (url: URL) => (url.searchParams.get('q') ? { ...PAGE, total: 3 } : PAGE),
      '/api/sellers': SELLERS,
    });
    await screen.findByText('Café Añejo Roasters');

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'jose');
    expect(customerRequests(api.calls).filter((request) => request.q)).toHaveLength(0);

    await waitFor(() => expect(customerRequests(api.calls).at(-1)).toMatchObject({ q: 'jose', page: '1' }));
    expect(customerRequests(api.calls).filter((request) => request.q)).toEqual([expect.objectContaining({ q: 'jose' })]);
  });

  it('says how many customers match the text', async () => {
    renderWithApi(<CustomerTable />, {
      '/api/customers': (url: URL) => (url.searchParams.get('q') ? { ...PAGE, total: 3 } : PAGE),
      '/api/sellers': SELLERS,
    });
    expect(await screen.findByText('Showing 1 to 25 of 2,000 · by name')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'jose');

    expect(await screen.findByText('3 customers match "jose"')).toBeInTheDocument();
  });

  it('says "1 customer matches" for one', async () => {
    renderWithApi(<CustomerTable />, {
      '/api/customers': (url: URL) => (url.searchParams.get('q') ? { ...PAGE, total: 1, customers: CUSTOMERS.slice(0, 1) } : PAGE),
      '/api/sellers': SELLERS,
    });
    await screen.findByText('Café Añejo Roasters');

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'anejo');

    expect(await screen.findByText('1 customer matches "anejo"')).toBeInTheDocument();
  });

  it('shows the contact under the company and the last purchase as a date', async () => {
    renderWithApi(<CustomerTable />, { '/api/customers': PAGE, '/api/sellers': SELLERS });

    const cafe = (await screen.findByText('Café Añejo Roasters')).closest('tr') as HTMLElement;
    expect(within(cafe).getByText('José Álvarez')).toBeInTheDocument();
    expect(within(cafe).getByText('Santa Fe, NM')).toBeInTheDocument();
    expect(within(cafe).getByText('Dec 15, 2026')).toBeInTheDocument();
    expect(within(cafe).getByText('$9,412.70')).toBeInTheDocument();
    const blue = screen.getByText('Blue Mesa Brewing').closest('tr') as HTMLElement;
    expect(within(blue).getByText('Never')).toBeInTheDocument();
  });

  it('filters by account owner', async () => {
    const { api } = renderWithApi(<CustomerTable regionId={2} />, { '/api/customers': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('Café Añejo Roasters');

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Account owner' }), 'Marisol Vega');

    await waitFor(() => expect(customerRequests(api.calls).at(-1)).toMatchObject({ ownerId: '1', regionId: '2', page: '1' }));
  });

  it('a new region clears the account owner and goes back to the first page', async () => {
    const { api, rerender } = renderWithApi(<CustomerTable regionId={1} />, { '/api/customers': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('Café Añejo Roasters');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Account owner' }), 'Marisol Vega');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(customerRequests(api.calls).at(-1)).toMatchObject({ ownerId: '1', page: '2', regionId: '1' }));

    rerender(<CustomerTable regionId={2} />);

    await waitFor(() => expect(customerRequests(api.calls).at(-1)).toMatchObject({ page: '1', regionId: '2' }));
    expect(customerRequests(api.calls).at(-1)).not.toHaveProperty('ownerId');
  });

  it('sorts by last purchase when its header is clicked', async () => {
    const { api } = renderWithApi(<CustomerTable />, { '/api/customers': PAGE, '/api/sellers': SELLERS });
    await screen.findByText('Café Añejo Roasters');

    await userEvent.click(screen.getByRole('button', { name: 'Last purchase' }));

    await waitFor(() => expect(customerRequests(api.calls).at(-1)).toMatchObject({ sort: 'lastPurchase', dir: 'desc' }));
    expect(screen.getByRole('columnheader', { name: 'Last purchase' })).toHaveAttribute('aria-sort', 'descending');
  });

  it('says so when the customers cannot be loaded', async () => {
    renderWithApi(<CustomerTable />, { '/api/customers': unreachable, '/api/sellers': SELLERS });

    expect(await screen.findByRole('alert')).toHaveTextContent('The API is not answering');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
