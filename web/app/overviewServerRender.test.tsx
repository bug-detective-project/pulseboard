import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CurrentGoal, Overview } from '../lib/api/types';
import OverviewPage from './page';

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

// The chart loads in the browser only; its own test draws it.
vi.mock('../components/overview/SalesChartFrame', () => ({ SalesChartFrame: () => <div data-testid="chart" /> }));

const OVERVIEW: Overview = {
  from: '2026-12-09',
  to: '2026-12-15',
  revenueCents: 9_412_050,
  sales: 561,
  averageCents: 16_777,
  previous: { revenueCents: 9_100_000, sales: 549, averageCents: 16_575 },
  byDay: [{ day: '2026-12-15', revenueCents: 980_000, sales: 59 }],
  topSellers: [{ sellerId: 1, name: 'Marisol Vega', region: 'West', sales: 41, revenueCents: 702_400 }],
  byRegion: [{ regionId: 1, name: 'West', revenueCents: 3_196_210 }],
  latest: [{ id: 60_000, number: 'SO-160412', customer: 'Café Añejo Roasters', seller: 'José Ramírez', items: 1, soldAt: '2026-12-15T17:42:00.000Z', totalCents: 8400 }],
  notice: { title: 'Quarter close on Friday.', text: 'Orders booked after Dec 18 count toward the first quarter.' },
};

const GOAL: CurrentGoal = { month: '2026-12', goalCents: 42_000_000, revenueCents: 20_850_200, dayOfMonth: 15, daysInMonth: 31 };

const loadOverview = vi.hoisted(() => vi.fn());
vi.mock('../lib/overview/load', () => ({ loadOverview }));

describe('the overview page', () => {
  it('arrives with the indicators and the latest sales in it, read on the server', async () => {
    // Nothing the browser would fetch ever answers here: what shows came with the page.
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));
    loadOverview.mockResolvedValue({ overview: OVERVIEW, goal: GOAL, days: 7 });

    render(await OverviewPage({ searchParams: Promise.resolve({ days: '7' }) }));

    expect(loadOverview).toHaveBeenCalledWith({ days: 7 });
    expect(screen.getByText('Sales from Wednesday, Dec 9 to Tuesday, Dec 15, 2026 · all regions')).toBeInTheDocument();
    expect(screen.getByText('$94,120.50')).toBeInTheDocument();
    expect(screen.getAllByText('Café Añejo Roasters').length).toBeGreaterThan(0);
  });
});
