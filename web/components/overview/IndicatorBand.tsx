import type { CurrentGoal, DayRevenue, Overview } from '../../lib/api/types';
import { formatCount } from '../../lib/format/plural';
import { formatMoney } from '../../lib/format/money';
import { change } from '../../lib/overview/goal';
import { Indicator } from '../ui/Indicator';
import { GoalCard } from './GoalCard';

/** The four indicators in one band cut by hairlines: two rows below 1024px, one column below 420px. */
export function IndicatorBand({
  overview,
  goal,
  days,
  filled,
  regionChosen,
}: {
  overview: Overview;
  goal: CurrentGoal;
  days: number;
  filled: DayRevenue[];
  regionChosen: boolean;
}) {
  const { previous } = overview;
  const note = previous.sales === 0 ? `no sales in the ${days} days before` : `against the ${days} days before`;
  const sold = filled.filter((day) => day.sales > 0);
  return (
    // Four columns of the same width, so the numbers line up from one indicator to the next.
    <div className="grid grid-cols-[repeat(4,280px)] gap-px overflow-hidden rounded-panel border border-border bg-border">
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
      <GoalCard goal={goal} regionChosen={regionChosen} />
    </div>
  );
}
