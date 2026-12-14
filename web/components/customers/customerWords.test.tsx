import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCustomerFilters } from '../../store/customer-filters';
import { renderWithApi } from '../../test/render';
import { CustomerTable } from './CustomerTable';

const SAGUARO = {
  id: 41,
  company: 'Saguaro Distillery',
  contact: 'Maria Lopez',
  city: 'Tucson',
  state: 'AZ',
  owner: { id: 12, name: 'José Ramírez' },
  sales12m: 18,
  lastPurchase: '2026-12-10',
  revenue12mCents: 412_870,
};

const SELLERS = { sellers: [{ id: 12, name: 'José Ramírez', region: 'Mountain' }] };

/** Answers every search with `total` matches, Saguaro Distillery on the page. */
function customers(total: number) {
  return (url: URL) => ({ total: url.searchParams.get('q') ? total : 2000, page: 1, pageSize: 25, customers: [SAGUARO] });
}

describe('the words of the customer list', () => {
  beforeEach(() => {
    useCustomerFilters.getState().reset();
  });

  it('says "1 customer matches" for one', async () => {
    renderWithApi(<CustomerTable />, { '/api/customers': customers(1), '/api/sellers': SELLERS });
    await screen.findByText('Saguaro Distillery');

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'saguaro');

    expect(await screen.findByText('1 customer matches "saguaro"')).toBeInTheDocument();
  });

  it('writes a count of matches the American way, with a comma', async () => {
    renderWithApi(<CustomerTable />, { '/api/customers': customers(1204), '/api/sellers': SELLERS });
    await screen.findByText('Saguaro Distillery');

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'a');

    expect(await screen.findByText('1,204 customers match "a"')).toBeInTheDocument();
  });

  it('writes the last purchase the American way also for a reader whose browser speaks German', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE');
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['de-DE', 'de']);

    renderWithApi(<CustomerTable />, { '/api/customers': customers(1), '/api/sellers': SELLERS });

    const row = (await screen.findByText('Saguaro Distillery')).closest('tr') as HTMLElement;
    expect(within(row).getByText('Dec 10, 2026')).toBeInTheDocument();
  });
});
