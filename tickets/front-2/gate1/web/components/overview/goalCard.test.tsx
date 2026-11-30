import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { CurrentGoal } from '../../lib/api/types';
import { goalProgress } from '../../lib/overview/goal';
import { GoalCard } from './GoalCard';

const GOAL: CurrentGoal = { month: '2026-12', goalCents: 42_000_000, revenueCents: 20_850_200, dayOfMonth: 15, daysInMonth: 31 };

/** The card whose label is `label`. */
function card(label: string) {
  return within(screen.getByText(label, { selector: 'p' }).closest('section') as HTMLElement);
}

describe('the goal of the month', () => {
  it('is on pace at 50% with 48% of the month gone, and behind at 40%', () => {
    expect(goalProgress(GOAL)).toEqual({ percent: 50, pacePercent: 48, onPace: true });
    expect(goalProgress({ ...GOAL, revenueCents: 16_800_000 })).toEqual({ percent: 40, pacePercent: 48, onPace: false });
  });

  it('is 0% in a month with no sale, and in a month with no goal', () => {
    expect(goalProgress({ ...GOAL, revenueCents: 0, dayOfMonth: 1 })).toEqual({ percent: 0, pacePercent: 3, onPace: false });
    expect(goalProgress({ ...GOAL, goalCents: 0, revenueCents: 1000 }).percent).toBe(0);
  });

  it('shows the percent, the amounts, a gauge and the pace of the month', () => {
    render(<GoalCard goal={GOAL} />);

    const goal = card('December goal');
    expect(goal.getByText('50%')).toBeInTheDocument();
    expect(goal.getByText('$208,502.00 of $420,000.00')).toBeInTheDocument();
    expect(goal.getByRole('img', { name: '50% of the goal, with 48% of the month gone' })).toBeInTheDocument();
    expect(goal.getByText('On pace: 48% of the month is gone')).toBeInTheDocument();
  });

  it('says "Behind" when the goal is not as far along as the month', () => {
    render(<GoalCard goal={{ ...GOAL, revenueCents: 0 }} />);

    expect(card('December goal').getByText('Behind: 48% of the month is gone')).toBeInTheDocument();
  });

  it('says the goal is the company\'s when a region is chosen', () => {
    render(<GoalCard goal={GOAL} regionChosen />);

    const goal = card('December company goal');
    expect(goal.getByText('50%')).toBeInTheDocument();
    expect(goal.getByText('$208,502.00 of $420,000.00 · all regions')).toBeInTheDocument();
  });

  it('sends to Settings when the month has no goal', () => {
    render(<GoalCard goal={{ ...GOAL, goalCents: 0 }} />);

    const goal = card('December goal');
    expect(goal.getByText('Not set')).toBeInTheDocument();
    expect(goal.getByRole('link', { name: 'Set the goal in Settings' })).toHaveAttribute('href', '/settings');
  });
});
