import type { CurrentGoal } from '../api/types';

/**
 * How far the month is toward its goal, and how much of the month is gone. The month is on pace
 * while the goal is at least as far along as the calendar.
 */
export function goalProgress({ goalCents, revenueCents, dayOfMonth, daysInMonth }: Omit<CurrentGoal, 'month'>): {
  percent: number;
  pacePercent: number;
  onPace: boolean;
} {
  const percent = goalCents > 0 ? Math.round((revenueCents / goalCents) * 100) : 0;
  const pacePercent = Math.round((dayOfMonth / daysInMonth) * 100);
  return { percent, pacePercent, onPace: percent >= pacePercent };
}

/** The change from one period to the next in percent, or null when there is nothing to compare with. */
export function change(current: number, previous: number): number | null {
  return previous === 0 ? null : ((current - previous) / previous) * 100;
}
