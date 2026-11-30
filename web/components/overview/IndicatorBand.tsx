import type { DayRevenue, Overview } from '../../lib/api/types';
import { formatCount } from '../../lib/format/plural';
import { formatMoney } from '../../lib/format/money';
import { change } from '../../lib/overview/goal';
import { Indicator } from '../ui/Indicator';

/** The indicators in one band cut by hairlines: one column below 768px. */
export function IndicatorBand({ overview, days, filled }: { overview: Overview; days: number; filled: DayRevenue[] }) {
  const { previous } = overview;
  const note = previous.sales === 0 ? `no sales in the ${days} days before` : `against the ${days} days before`;
  const sold = filled.filter((day) => day.sales > 0);
  return (
    <div className="grid grid-cols-3 gap-px overflow-hidden rounded-panel border border-border bg-border max-md:grid-cols-1">
      <Indicator
        label="Revenue"
        value={formatMoney(overview.revenueCents)}
        delta={change(overview.revenueCents, previous.revenueCents)}
        note={note}
        trend={filled.map((day) => day.revenueCents)}
      />
      <Indicator label="Sales" value={formatCount(overview.sales)} delta={change(overview.sales, previous.sales)} note={note} trend={filled.map((day) => day.sales)} />
      <Indicator
        label="Average sale"
        value={formatMoney(overview.averageCents)}
        delta={change(overview.averageCents, previous.averageCents)}
        note={note}
        trend={sold.map((day) => day.revenueCents / day.sales)}
      />
    </div>
  );
}
