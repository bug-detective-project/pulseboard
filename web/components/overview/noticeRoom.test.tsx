import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CurrentGoal, Overview } from '../../lib/api/types';
import type { OverviewResult } from '../../lib/overview/load';
import { OverviewView } from './OverviewView';

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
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
  byDay: [{ day: '2026-12-15', revenueCents: 980_000, sales: 59 }],
  topSellers: [],
  byRegion: [],
  latest: [],
  notice: { title: 'Quarter close on Friday.', text: 'Orders booked after Dec 18 count toward the first quarter.' },
};

const GOAL: CurrentGoal = { month: '2026-12', goalCents: 42_000_000, revenueCents: 20_850_200, dayOfMonth: 15, daysInMonth: 31 };

const data = { overview: OVERVIEW, goal: GOAL, days: 30 } as OverviewResult;

describe('the notice of the overview', () => {
  it('comes with the page, in the first render: the browser does not ask the API for it', () => {
    const fetch = vi.fn<(input: RequestInfo | URL) => Promise<Response>>(() => new Promise(() => {}));
    vi.stubGlobal('fetch', fetch);

    render(<OverviewView data={data} />);

    expect(screen.getByRole('status')).toHaveTextContent('Quarter close on Friday. Orders booked after Dec 18 count toward the first quarter.');
    expect(fetch.mock.calls.map(([input]) => String(input)).filter((url) => url.includes('/api/overview'))).toEqual([]);
  });

  it('hides its text when dismissed and keeps its room, so nothing below moves', async () => {
    render(<OverviewView data={data} />);

    const notice = screen.getByRole('status');
    await userEvent.click(within(notice).getByRole('button', { name: 'Dismiss the notice' }));

    expect(notice).toBeInTheDocument();
    expect(notice).toHaveStyle({ visibility: 'hidden' });
  });
});
