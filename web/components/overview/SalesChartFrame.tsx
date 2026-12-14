'use client';

import dynamic from 'next/dynamic';
import type { DayRevenue } from '../../lib/api/types';
import { CHART_ROOM } from './chart-size';

/** The chart is drawn in the browser only, from its own file, after the rest of the page. */
const SalesChart = dynamic(() => import('./SalesChart'), { ssr: false, loading: () => <div className={CHART_ROOM} /> });

/** Keeps the room of the chart while its code loads, so nothing below moves. */
export function SalesChartFrame({ days }: { days: DayRevenue[] }) {
  return (
    <div className="px-6 pt-5 max-md:px-4">
      <SalesChart days={days} />
    </div>
  );
}
