import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SalesReport } from '../../lib/api/types';
import { ReportView } from './ReportView';

const navigation = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: navigation.push }) }));

const NAMES = ['Marisol Vega', 'Zoë Lindqvist', 'José Ramírez', 'Renée Dubois', 'Tobias Engel', 'Aaliyah Monroe', 'Kenji Watanabe', 'Fatima Haddad', 'Priya Raman', 'Erik Johansson'];

const REPORT: SalesReport = {
  from: '2026-11-01',
  to: '2026-11-30',
  revenueCents: 1_000_000,
  sales: 100,
  averageCents: 10_000,
  refundedCents: 794_015,
  refundedSales: 48,
  previousRevenueCents: 954_198,
  bySeller: NAMES.map((name, index) => ({
    sellerId: index + 1,
    name,
    region: index % 2 === 0 ? 'West' : 'Midwest',
    sales: 10,
    revenueCents: 145_000 - index * 10_000,
    averageCents: 14_500 - index * 1000,
    sharePercent: 14.5 - index,
  })),
  byRegion: [
    { regionId: 1, name: 'West', sellers: 5, revenueCents: 600_000, sharePercent: 60 },
    { regionId: 3, name: 'Midwest', sellers: 5, revenueCents: 400_000, sharePercent: 40 },
  ],
};

function view(report: Partial<SalesReport> = {}, period?: string, regionId?: number) {
  return render(<ReportView data={{ report: { ...REPORT, ...report }, today: '2026-12-15', period, regionId }} />);
}

function tile(label: string) {
  return within(screen.getByText(label, { selector: 'p' }).closest('section') as HTMLElement);
}

describe('ReportView', () => {
  it('shows the three indicators and the change against the month before', () => {
    view();

    expect(screen.getByText('November 2026 · all regions · paid sales, refunds left out')).toBeInTheDocument();
    expect(tile('Revenue').getByText('$10,000.00')).toBeInTheDocument();
    expect(tile('Revenue').getByText('up')).toBeInTheDocument();
    expect(tile('Revenue').getByText(/4\.8%/)).toBeInTheDocument();
    expect(tile('Revenue').getByText(/against October/)).toBeInTheDocument();
    expect(tile('Sales').getByText('100')).toBeInTheDocument();
    expect(tile('Sales').getByText('$100.00 on average')).toBeInTheDocument();
    expect(tile('Refunded').getByText('$7,940.15')).toBeInTheDocument();
    expect(tile('Refunded').getByText('48 sales, not counted in the revenue')).toBeInTheDocument();
  });

  it('the last row is the total and equals the revenue above', () => {
    view();

    const total = within(screen.getByRole('table', { name: 'Revenue by seller' }).querySelector('tfoot') as HTMLElement);
    expect(total.getByText('All 10 sellers')).toBeInTheDocument();
    expect(total.getByText('2 regions')).toBeInTheDocument();
    expect(total.getByText('$10,000.00')).toBeInTheDocument();
    expect(total.getByText('100')).toBeInTheDocument();
  });

  it('pages the sellers 8 at a time and keeps the total row', async () => {
    view();

    const table = () => within(screen.getByRole('table', { name: 'Revenue by seller' }));
    const sellerRows = () => table().getAllByRole('row').filter((row) => row.closest('tbody'));
    expect(sellerRows()).toHaveLength(8);
    expect(screen.getByText('Showing 1 to 8 of 10 · highest revenue first')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(sellerRows()).toHaveLength(2);
    expect(table().getByText('Priya Raman')).toBeInTheDocument();
    expect(table().getByText('Erik Johansson')).toBeInTheDocument();
    expect(table().queryByText('Marisol Vega')).not.toBeInTheDocument();
    expect(table().getByText('All 10 sellers')).toBeInTheDocument();
  });

  it('a new period or region starts the sellers on the first page', async () => {
    const { rerender } = view();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Priya Raman')).toBeInTheDocument();

    const mountain = { ...REPORT, bySeller: REPORT.bySeller.slice(0, 9) };
    rerender(<ReportView data={{ report: mountain, today: '2026-12-15', period: undefined, regionId: 2 }} />);

    expect(screen.getByText('Marisol Vega')).toBeInTheDocument();
    expect(screen.getByText('Showing 1 to 8 of 9 · highest revenue first')).toBeInTheDocument();
  });

  it('shows an empty report for a month with no sale', () => {
    view({ revenueCents: 0, sales: 0, averageCents: 0, refundedCents: 0, refundedSales: 0, previousRevenueCents: 0, bySeller: [], byRegion: [] });

    expect(tile('Revenue').getByText('$0.00')).toBeInTheDocument();
    expect(tile('Sales').getByText('0')).toBeInTheDocument();
    expect(tile('Refunded').getByText('0 sales, not counted in the revenue')).toBeInTheDocument();
    // The sellers and the regions both say so; the total row stays.
    expect(screen.getAllByText('No sales in this period')).toHaveLength(2);
    expect(screen.getByText('All sellers')).toBeInTheDocument();
  });

  it('offers the twelve months before today, the year to date and all time', async () => {
    view({}, undefined, 2);

    const picker = screen.getByRole('combobox', { name: 'Period' });
    const options = within(picker).getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual([
      'November 2026',
      'October 2026',
      'September 2026',
      'August 2026',
      'July 2026',
      'June 2026',
      'May 2026',
      'April 2026',
      'March 2026',
      'February 2026',
      'January 2026',
      'December 2025',
      'Year to date',
      'All time',
    ]);
    expect(picker).toHaveValue('2026-11');

    await userEvent.selectOptions(picker, 'Year to date');
    expect(navigation.push).toHaveBeenLastCalledWith('/reports?period=ytd&region=2');
  });

  it('the export link carries the period and the region', () => {
    view({}, '2026-10', 3);
    expect(screen.getByRole('link', { name: 'Export CSV' })).toHaveAttribute('href', '/api/reports/sales.csv?period=2026-10&regionId=3');
  });
});
