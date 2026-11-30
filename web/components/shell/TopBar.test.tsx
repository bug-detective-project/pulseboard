import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TopBar } from './TopBar';

const navigation = vi.hoisted(() => ({ pathname: '/', search: '', push: vi.fn() }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
  useSearchParams: () => new URLSearchParams(navigation.search),
  useRouter: () => ({ push: navigation.push }),
}));

// Next's Link becomes a plain anchor that shows the prefetch it was given.
vi.mock('next/link', () => ({
  default: ({ href, prefetch, children, ...rest }: { href: string; prefetch?: boolean; children: ReactNode }) => (
    <a href={href} data-prefetch={String(prefetch)} {...rest}>
      {children}
    </a>
  ),
}));

describe('TopBar', () => {
  beforeEach(() => {
    navigation.pathname = '/';
    navigation.search = '';
    navigation.push.mockReset();
  });

  it('marks the tab of the page', () => {
    navigation.pathname = '/sales';
    render(<TopBar today="2026-12-15" />);

    expect(screen.getByRole('link', { name: 'Sales' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current');
    expect(screen.getByText('Tue · Dec 15, 2026')).toBeInTheDocument();
  });

  it('changing the region keeps the rest of the address', async () => {
    navigation.pathname = '/sales';
    navigation.search = 'days=7&q=jose';
    const { rerender } = render(<TopBar today="2026-12-15" />);

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Region' }), 'Mountain');
    expect(navigation.push).toHaveBeenLastCalledWith('/sales?days=7&q=jose&region=2');

    navigation.search = 'days=7&region=2';
    rerender(<TopBar today="2026-12-15" />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Region' }), 'All regions');
    expect(navigation.push).toHaveBeenLastCalledWith('/sales?days=7');
  });

  it('the tabs do not prefetch, and keep the region', () => {
    navigation.search = 'region=3&days=7';
    render(<TopBar today="2026-12-15" />);

    const tabs = screen.getAllByRole('link').filter((link) => link.closest('nav'));
    expect(tabs.map((tab) => tab.textContent)).toEqual(['Overview', 'Sales', 'Reports', 'Customers', 'Settings']);
    expect(tabs.map((tab) => tab.getAttribute('data-prefetch'))).toEqual(['false', 'false', 'false', 'false', 'false']);
    expect(screen.getByRole('link', { name: 'Customers' })).toHaveAttribute('href', '/customers?region=3');
    expect(screen.getByRole('combobox', { name: 'Region' })).toHaveValue('3');
  });
});
