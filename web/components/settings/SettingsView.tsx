import type { ReactNode } from 'react';
import type { CurrentGoal } from '../../lib/api/types';
import { formatCount } from '../../lib/format/plural';
import { formatDay, formatWhen } from '../../lib/format/dates';
import { formatMoney } from '../../lib/format/money';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Panel } from '../ui/Panel';
import { GoalForm } from './GoalForm';

export interface DatabaseNumbers {
  sales: number;
  customers: number;
  sellers: number;
  regions: number;
  firstSale: string;
}

/** 9:42 AM of December 15, 2026 in Portland: the example of the formats. */
const EXAMPLE_INSTANT = '2026-12-15T17:42:00.000Z';

function Values({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 px-6 py-5 max-md:px-4">
      {rows.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="label self-center">{name}</dt>
          <dd className="m-0 text-right text-[13px] tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Settings: how the app writes dates and money, the goal of the month, and what the database holds. */
export function SettingsView({ goal, numbers }: { goal: CurrentGoal; numbers: DatabaseNumbers }) {
  return (
    <>
      <div>
        <h1>Settings</h1>
        <p className="mt-0.5 text-[13px] text-muted">What the team is aiming for, and how PulseBoard writes dates and money.</p>
      </div>
      <div className="grid grid-cols-2 items-start gap-4 max-md:grid-cols-1">
        <div className="grid content-start gap-4">
          <Panel title="Formats">
            <Values
              rows={[
                ['Dates', formatWhen(EXAMPLE_INSTANT)],
                ['Money', formatMoney(120_490)],
                ['Time zone', 'Pacific Time (Portland)'],
              ]}
            />
          </Panel>
          <Panel title="Data">
            <Values
              rows={[
                ['Sales on record', formatCount(numbers.sales)],
                ['Customers', formatCount(numbers.customers)],
                ['Sellers', `${formatCount(numbers.sellers)} in ${numbers.regions} regions`],
                ['First sale', formatDay(numbers.firstSale)],
              ]}
            />
            <div className="px-6 pb-5 max-md:px-4">
              <a href="/api/docs" className={buttonClass()}>
                <Icon name="book" />
                API documentation
              </a>
            </div>
          </Panel>
        </div>
        <Panel title="Monthly goal">
          <GoalForm month={goal.month} goalCents={goal.goalCents} />
        </Panel>
      </div>
    </>
  );
}
