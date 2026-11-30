import type { CurrentGoal } from '../../lib/api/types';
import { formatMonthName } from '../../lib/format/dates';
import { formatMoney } from '../../lib/format/money';
import { goalProgress } from '../../lib/overview/goal';
import { Indicator } from '../ui/Indicator';

/**
 * The goal of the month: how far along it is, as a gauge, against how much of the month is gone.
 * The goal is the company's; with a region chosen, the card says so, next to that region's numbers.
 */
export function GoalCard({ goal, regionChosen = false }: { goal: CurrentGoal; regionChosen?: boolean }) {
  const label = `${formatMonthName(goal.month)} ${regionChosen ? 'company goal' : 'goal'}`;
  if (goal.goalCents === 0) {
    return (
      <Indicator
        pop
        icon="target"
        label={label}
        value="Not set"
        note={
          <a href="/settings" className="text-brand-text underline">
            Set the goal in Settings
          </a>
        }
      />
    );
  }
  const { percent, pacePercent, onPace } = goalProgress(goal);
  return (
    <Indicator pop icon="target" label={label} value={`${percent}%`} note={`${formatMoney(goal.revenueCents)} of ${formatMoney(goal.goalCents)}${regionChosen ? ' · all regions' : ''}`}>
      <div role="img" aria-label={`${percent}% of the goal, with ${pacePercent}% of the month gone`} className="meter-steps mt-2 mb-1 h-2.5">
        <i className="meter-fill block h-full" style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      <p className="text-xs text-muted">
        {onPace ? 'On pace' : 'Behind'}: {pacePercent}% of the month is gone
      </p>
    </Indicator>
  );
}
