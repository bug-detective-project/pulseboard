'use client';

import dynamic from 'next/dynamic';
import type { DayRevenue } from '../../lib/api/types';

const ROOM = 'h-[260px] max-md:h-[210px]';

/** The chart is drawn in the browser only, from its own file, after the rest of the page. */
const SalesChart = dynamic(() => import('./SalesChart'), { ssr: false, loading: () => <div className={ROOM} /> });

/** Keeps the room of the chart while its code loads, so nothing below moves. */
export function SalesChartFrame({ days }: { days: DayRevenue[] }) {
  return (
    <div className="px-3.5 pt-4">
      <SalesChart days={days} />
    </div>
  );
}
