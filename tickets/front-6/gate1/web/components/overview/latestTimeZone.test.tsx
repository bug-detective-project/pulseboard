import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { LatestSales } from './LatestSales';

// A reader in Tokyo, set before the modules load: a formatter written at the top of a module takes
// the time zone of the moment it is made.
const zone = vi.hoisted(() => {
  const before = process.env.TZ;
  process.env.TZ = 'Asia/Tokyo';
  return before;
});

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));

afterAll(() => {
  process.env.TZ = zone;
});

const SALES = [
  { id: 60_000, number: 'SO-160412', customer: 'Cedar Ridge Clinic', seller: 'Tobias Engel', items: 1, soldAt: '2026-12-15T17:57:49.000Z', totalCents: 11_003 },
];

describe('the latest sales', () => {
  it('say the time in Portland, the company\'s time zone, also for a reader in Tokyo', () => {
    expect(new Date('2026-12-15T17:57:49.000Z').getHours()).toBe(2);

    render(<LatestSales sales={SALES} />);

    const row = within(screen.getByRole('table', { name: 'Latest sales' })).getByText('Cedar Ridge Clinic').closest('tr') as HTMLElement;
    expect(within(row).getByText('Dec 15, 2026, 9:57 AM')).toBeInTheDocument();
    expect(within(row).getByText('1 item')).toBeInTheDocument();
    expect(within(row).getByText('$110.03')).toBeInTheDocument();
  });
});
