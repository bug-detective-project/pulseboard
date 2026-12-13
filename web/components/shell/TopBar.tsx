'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { formatDay, formatWeekday } from '../../lib/format/dates';
import { Avatar } from '../ui/Avatar';
import { Icon } from '../ui/Icon';
import { RegionPicker } from './RegionPicker';
import { Tabs } from './Tabs';

const BAR
  = 'sticky top-0 z-10 grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-6 border-b border-border bg-bar px-6 max-tabs:h-auto max-tabs:grid-cols-[minmax(0,1fr)_auto] max-tabs:gap-x-3 max-tabs:px-3.5 max-tabs:pt-2';

function Brand() {
  return (
    <Link href="/" prefetch={false} className="flex items-center gap-2.5 text-sm font-semibold tracking-[-0.2px] whitespace-nowrap no-underline">
      <span className="grid size-[22px] place-items-center rounded-[6px] bg-brand text-pop-ink">
        <Icon name="pulse" />
      </span>
      <span>
        PulseBoard
        <small className="ml-2 text-xs font-normal tracking-normal text-muted max-xs:hidden">Harbor &amp; Pine</small>
      </span>
    </Link>
  );
}

function Today({ day }: { day?: string }) {
  return day
    ? (
        <span className="font-mono text-[13px] whitespace-nowrap text-muted max-tabs:hidden">
          {formatWeekday(day)} · {formatDay(day)}
        </span>
      )
    : null;
}

/** The bar on top: the mark, the sections as tabs, the app's day, the region and who is looking. */
export function TopBar({ today }: { today?: string }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const region = search.get('region') ?? '';

  function chooseRegion(value: string) {
    const next = new URLSearchParams(search.toString());
    if (value === '') {
      next.delete('region');
    } else {
      next.set('region', value);
    }
    const query = next.toString();
    router.push(query === '' ? pathname : `${pathname}?${query}`);
  }

  return (
    <header className={BAR}>
      <Brand />
      <Tabs pathname={pathname} region={region} />
      <div className="flex items-center gap-3">
        <Today day={today} />
        <RegionPicker value={region} onChange={chooseRegion} />
        <Avatar name="Dana Castillo" title="Dana Castillo, sales manager" />
      </div>
    </header>
  );
}

/** The bar while the address is not known yet (a page drawn ahead of any request): same size. */
export function TopBarPlaceholder({ today }: { today?: string }) {
  return (
    <header className={BAR}>
      <Brand />
      <Tabs pathname="" region="" />
      <div className="flex items-center gap-3">
        <Today day={today} />
        <RegionPicker value="" disabled />
        <Avatar name="Dana Castillo" title="Dana Castillo, sales manager" />
      </div>
    </header>
  );
}
