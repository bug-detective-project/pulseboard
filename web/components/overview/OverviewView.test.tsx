import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { UNREACHABLE } from '../../lib/api/errors';
import type { CurrentGoal, Overview } from '../../lib/api/types';
import type { OverviewResult } from '../../lib/overview/load';
import { OverviewView } from './OverviewView';

vi.mock('next/link', () => ({
  default: ({ href, prefetch, children, ...rest }: { href: string; prefetch?: boolean; children: ReactNode }) => (
    <a href={href} data-prefetch={String(prefetch)} {...rest}>
      {children}
    </a>
  ),
}));

// The chart loads in the browser only; its own test draws it.
vi.mock('./SalesChartFrame', () => ({ SalesChartFrame: () => <div data-testid="chart" /> }));

const OVERVIEW: Overview = {
  from: '2026-11-16',
  to: '2026-12-15',
  revenueCents: 41_238_025,
  sales: 2466,
  averageCents: 16_723,
  previous: { revenueCents: 38_830_000, sales: 2392, averageCents: 16_790 },
  byDay: [
    { day: '2026-11-16', revenueCents: 1_574_700, sales: 94 },
    { day: '2026-11-27', revenueCents: 2_184_700, sales: 131 },
    { day: '2026-12-15', revenueCents: 980_000, sales: 59 },
  ],
  topSellers: [
    { sellerId: 1, name: 'Marisol Vega', region: 'West', sales: 188, revenueCents: 3_148_210 },
    { sellerId: 21, name: 'Zoë Lindqvist', region: 'Midwest', sales: 171, revenueCents: 2_891_045 },
  ],
  byRegion: [
    { regionId: 1, name: 'West', revenueCents: 13_196_210 },
    { regionId: 2, name: 'Mountain', revenueCents: 7_835_220 },
  ],
  latest: [
    { id: 60_000, number: 'SO-160412', customer: 'Café Añejo Roasters', seller: 'José Ramírez', items: 1, soldAt: '2026-12-15T17:42:00.000Z', totalCents: 8400 },
    { id: 59_999, number: 'SO-160411', customer: 'Lakeshore Legal Group', seller: 'Zoë Lindqvist', items: 6, soldAt: '2026-12-15T17:27:00.000Z', totalCents: 41_260 },
  ],
  notice: { title: 'Quarter close on Friday.', text: 'Orders booked after Dec 18 count toward the first quarter.' },
};

const GOAL: CurrentGoal = { month: '2026-12', goalCents: 42_000_000, revenueCents: 20_850_200, dayOfMonth: 15, daysInMonth: 31 };

function data(overview: Partial<Overview> = {}, goal: Partial<CurrentGoal> = {}, regionId?: number): OverviewResult {
  return { overview: { ...OVERVIEW, ...overview }, goal: { ...GOAL, ...goal }, days: 30, regionId };
}

/** The indicator whose label is `label`. */
function indicator(label: string) {
  return within(screen.getByText(label, { selector: 'p' }).closest('section') as HTMLElement);
}

describe('OverviewView', () => {
  it('shows the four indicators with the change against the period before', () => {
    render(<OverviewView data={data()} />);

    expect(screen.getByText('Sales from Monday, Nov 16 to Tuesday, Dec 15, 2026 · all regions')).toBeInTheDocument();
    expect(indicator('Revenue').getByText('$412,380.25')).toBeInTheDocument();
    expect(indicator('Revenue').getByText('up')).toBeInTheDocument();
    expect(indicator('Revenue').getByText(/6\.2%/)).toBeInTheDocument();
    expect(indicator('Sales').getByText('2,466')).toBeInTheDocument();
    expect(indicator('Sales').getByText(/3\.1%/)).toBeInTheDocument();
    expect(indicator('Average sale').getByText('$167.23')).toBeInTheDocument();
    expect(indicator('Average sale').getByText('down')).toBeInTheDocument();
    expect(indicator('December goal').getByText('50%')).toBeInTheDocument();
    expect(indicator('December goal').getByText('$208,502.00 of $420,000.00')).toBeInTheDocument();
    expect(indicator('December goal').getByText('On pace: 48% of the month is gone')).toBeInTheDocument();
  });

  it('says the goal is the company\'s when a region is chosen', () => {
    render(<OverviewView data={data({}, {}, 2)} />);

    const goal = indicator('December company goal');
    expect(goal.getByText('50%')).toBeInTheDocument();
    expect(goal.getByText('$208,502.00 of $420,000.00 · all regions')).toBeInTheDocument();
  });

  it('shows zeros and no change for a period with no sale', () => {
    const empty = {
      revenueCents: 0,
      sales: 0,
      averageCents: 0,
      previous: { revenueCents: 0, sales: 0, averageCents: 0 },
      byDay: [],
      topSellers: [],
      latest: [],
      byRegion: [{ regionId: 1, name: 'West', revenueCents: 0 }],
    };
    render(<OverviewView data={data(empty, { revenueCents: 0 })} />);

    expect(indicator('Revenue').getByText('$0.00')).toBeInTheDocument();
    expect(indicator('Sales').getByText('0')).toBeInTheDocument();
    expect(indicator('Average sale').getByText('$0.00')).toBeInTheDocument();
    expect(screen.queryByText('up')).not.toBeInTheDocument();
    expect(screen.queryByText('down')).not.toBeInTheDocument();
    expect(screen.getAllByText('no sales in the 30 days before')).toHaveLength(3);
    // The latest sales and the top sellers both say so.
    expect(screen.getAllByText('No sales in this period')).toHaveLength(2);
    expect(indicator('December goal').getByText('Behind: 48% of the month is gone')).toBeInTheDocument();
  });

  it('shows the notice and hides it when dismissed, keeping its room', async () => {
    render(<OverviewView data={data()} />);

    const notice = screen.getByRole('status');
    expect(notice).toHaveTextContent('Quarter close on Friday. Orders booked after Dec 18 count toward the first quarter.');
    await userEvent.click(within(notice).getByRole('button', { name: 'Dismiss the notice' }));
    expect(notice).toBeInTheDocument();
    expect(notice).toHaveStyle({ visibility: 'hidden' });
  });

  it('shows no notice bar when there is none', () => {
    render(<OverviewView data={data({ notice: null })} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('the latest sales say "1 item" and the time in Portland', () => {
    render(<OverviewView data={data()} />);

    const latest = within(screen.getByRole('table', { name: 'Latest sales' }));
    const first = latest.getByText('Café Añejo Roasters').closest('tr') as HTMLElement;
    expect(within(first).getByText('1 item')).toBeInTheDocument();
    expect(within(first).getByText('Dec 15, 2026, 9:42 AM')).toBeInTheDocument();
    expect(within(first).getByText('$84.00')).toBeInTheDocument();
    expect(latest.getByText('6 items')).toBeInTheDocument();
  });

  it('the day table has one row a day, Thanksgiving with $0.00', () => {
    render(<OverviewView data={data()} />);

    const table = within(screen.getByRole('table', { name: 'Sales by day, one row a day' }));
    const rows = table.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(30);
    const thanksgiving = table.getByText('Nov 26, 2026').closest('tr') as HTMLElement;
    expect(within(thanksgiving).getByText('$0.00')).toBeInTheDocument();
    expect(within(rows[0]).getByText('$15,747.00')).toBeInTheDocument();
  });

  it('marks the period chosen', () => {
    render(<OverviewView data={data({}, {}, 2)} />);

    const periods = within(screen.getByRole('group', { name: 'Period' }));
    expect(periods.getByRole('link', { name: '30 days' })).toHaveAttribute('aria-current', 'true');
    expect(periods.getByRole('link', { name: '7 days' })).not.toHaveAttribute('aria-current');
    expect(periods.getByRole('link', { name: '7 days' })).toHaveAttribute('href', '/?days=7&region=2');
    expect(screen.getByText(/· Mountain$/)).toBeInTheDocument();
  });

  it('the error page says the sales service did not answer and offers to try again', () => {
    render(<OverviewView data={{ error: UNREACHABLE, days: 7, regionId: 3 }} />);

    expect(screen.getByRole('alert')).toHaveTextContent('The API is not answering');
    expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/?days=7&region=3');
  });
});
