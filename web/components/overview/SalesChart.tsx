'use client';

import { useChartKit } from '../../app/charts-provider';
import type { DayRevenue } from '../../lib/api/types';
import { formatDay, formatShortDay } from '../../lib/format/dates';
import { formatMoney } from '../../lib/format/money';
import { plural } from '../../lib/format/plural';
import { describeDays } from '../../lib/overview/describe';
import { CHART_HEIGHT, CHART_ROOM } from './chart-size';

type Kind = 'day' | 'today' | 'zero';
type ChartDay = DayRevenue & { kind: Kind };

/** The top of the scale when the period has no sale: $1,000, so the scale still reads. */
const EMPTY_TOP = 100_000;
const AXIS_TICK = { fill: 'var(--color-muted)', fontSize: 11 };

/** "$24k", "$1.5k", "$500", "$0": the scale of the chart. */
export function shortMoney(cents: number): string {
  const dollars = cents / 100;
  if (dollars < 1000) {
    return `$${Math.round(dollars)}`;
  }
  const thousands = dollars / 1000;
  return `$${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`;
}

interface BarShape {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: ChartDay;
}

/** A bar of a day; today's is striped, and a day with no sale is a dashed line on the floor. */
function DayBar({ x = 0, y = 0, width = 0, height = 0, payload }: BarShape) {
  if (!payload) {
    return <g />;
  }
  if (payload.kind === 'zero') {
    const floor = y + height;
    return <line data-day={payload.day} data-kind="zero" x1={x} x2={x + width} y1={floor} y2={floor} stroke="var(--color-warn)" strokeWidth={2} strokeDasharray="3 2" />;
  }
  return (
    <rect
      data-day={payload.day}
      data-kind={payload.kind}
      x={x}
      y={y}
      width={width}
      height={height}
      fill={payload.kind === 'today' ? 'url(#pulse-today)' : 'var(--color-chart)'}
      stroke={payload.kind === 'today' ? 'var(--color-chart)' : 'none'}
    />
  );
}

function DayTip({ active, payload }: { active?: boolean; payload?: { payload: ChartDay }[] }) {
  const day = active ? payload?.[0]?.payload : undefined;
  if (!day) {
    return null;
  }
  return (
    <div className="rounded-panel border border-border-strong bg-raised px-2.5 py-1.5 text-xs">
      <p className="font-semibold">{formatDay(day.day)}</p>
      <p className="text-muted tabular-nums">
        {formatMoney(day.revenueCents)} · {plural(day.sales, 'sale', 'sales')}
      </p>
    </div>
  );
}

/**
 * The revenue of every day of the period, one bar a day, the last one today. A screen reader gets
 * the description here and the table of the days next to the chart.
 */
export default function SalesChart({ days, width }: { days: DayRevenue[]; width?: number }) {
  const kit = useChartKit();
  const today = days.at(-1)?.day;
  // the chart skips the days with no data by itself
  const data: ChartDay[] = days.map((day) => ({ ...day, kind: day.day === today ? 'today' : day.sales === 0 ? 'zero' : 'day' }));
  const chart = (
    <kit.BarChart data={data} width={width} height={width ? CHART_HEIGHT : undefined} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
      <defs>
        <pattern id="pulse-today" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="7" fill="var(--color-chart-2)" />
        </pattern>
      </defs>
      <kit.CartesianGrid vertical={false} stroke="var(--color-border)" />
      <kit.XAxis dataKey="day" tickFormatter={formatShortDay} interval="preserveStartEnd" minTickGap={28} tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: 'var(--color-border-strong)' }} />
      <kit.YAxis
        tickFormatter={shortMoney}
        width={44}
        tick={AXIS_TICK}
        tickLine={false}
        axisLine={false}
        // Recharts rounds the scale on its own; a period with no sale needs a top to have a scale at all.
        domain={days.some((day) => day.revenueCents > 0) ? undefined : [0, EMPTY_TOP]}
      />
      <kit.Tooltip cursor={{ fill: 'var(--color-chart)', fillOpacity: 0.08 }} content={<DayTip />} />
      <kit.Bar dataKey="revenueCents" minPointSize={2} isAnimationActive={false} shape={(props: unknown) => <DayBar {...(props as BarShape)} />} />
    </kit.BarChart>
  );
  return (
    <div role="img" aria-label={describeDays(days)} className={CHART_ROOM}>
      {width ? chart : <kit.ResponsiveContainer>{chart}</kit.ResponsiveContainer>}
    </div>
  );
}
