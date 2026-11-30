import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CurrentGoal, DayRevenue, Overview } from '../../lib/api/types';
import { describeDays } from '../../lib/overview/describe';
import type { OverviewResult } from '../../lib/overview/load';
import { OverviewView } from './OverviewView';

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

// The chart loads in the browser only; in its place, a stand-in that says what it was given, the
// way the chart describes itself to a screen reader.
vi.mock('./SalesChartFrame', () => ({
  SalesChartFrame: ({ days }: { days: DayRevenue[] }) => <div role="img" aria-label={describeDays(days)} data-bars={days.length} />,
}));

const OVERVIEW: Overview = {
  from: '2026-11-16',
  to: '2026-12-15',
  revenueCents: 6_000_000,
  sales: 361,
  averageCents: 16_620,
  previous: { revenueCents: 5_900_000, sales: 350, averageCents: 16_857 },
  // The API sends only the days with sales: Thanksgiving, Thursday Nov 26, had none.
  byDay: [
    { day: '2026-11-25', revenueCents: 2_100_000, sales: 126 },
    { day: '2026-11-27', revenueCents: 2_920_000, sales: 176 },
    { day: '2026-12-15', revenueCents: 980_000, sales: 59 },
  ],
  topSellers: [],
  byRegion: [],
  latest: [],
  notice: null,
};

const GOAL: CurrentGoal = { month: '2026-12', goalCents: 42_000_000, revenueCents: 20_850_200, dayOfMonth: 15, daysInMonth: 31 };

describe('the chart of the days on the overview', () => {
  it('gets every day of the period, a day with no sale as zero', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));

    render(<OverviewView data={{ overview: OVERVIEW, goal: GOAL, days: 30 } as OverviewResult} />);

    const chart = screen.getByRole('img', { name: /^Sales by day from Nov 16 to Dec 15, 2026\./ });
    expect(chart).toHaveAttribute('data-bars', '30');
    expect(chart.getAttribute('aria-label')).toContain('Thursday, Nov 26');
  });
});
