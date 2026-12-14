import Link from 'next/link';
import { Icon, type IconName } from '../ui/Icon';

const SECTIONS: { href: string; label: string; icon: IconName }[] = [
  { href: '/', label: 'Overview', icon: 'home' },
  { href: '/sales', label: 'Sales', icon: 'receipt' },
  { href: '/reports', label: 'Reports', icon: 'chart' },
  { href: '/customers', label: 'Customers', icon: 'users' },
  { href: '/settings', label: 'Settings', icon: 'gear' },
];

function isCurrent(href: string, pathname: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The sections as tabs. They keep the region chosen, and none is fetched before it is opened
 * (prefetch off), so what a page loads is only its own.
 */
export function Tabs({ pathname, region }: { pathname: string; region: string }) {
  return (
    <nav
      aria-label="Sections"
      className="flex items-center gap-1 self-stretch overflow-x-auto tabs:[&>:first-child]:ms-auto tabs:[&>:last-child]:me-auto [scrollbar-width:none] max-tabs:col-span-full max-tabs:row-start-2 max-tabs:-mx-3.5 max-tabs:mt-2 max-tabs:h-10 max-tabs:border-t max-tabs:border-border max-tabs:px-1.5"
    >
      {SECTIONS.map((section) => (
        <Link
          key={section.href}
          href={region ? `${section.href}?region=${region}` : section.href}
          prefetch={false}
          aria-current={isCurrent(section.href, pathname) ? 'page' : undefined}
          className="flex items-center gap-2 rounded-[6px] px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted no-underline hover:text-ink aria-[current=page]:bg-sunken aria-[current=page]:text-ink max-xs:px-[9px]"
        >
          <Icon name={section.icon} className="size-4 max-xs:hidden" />
          {section.label}
        </Link>
      ))}
    </nav>
  );
}
