import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { monthOf } from '../clock';
import { instants, monthPeriod } from '../periods';
import type { CurrentGoal, SavedGoal } from './goals.dto';

@Injectable()
export class GoalsService {
  constructor(private readonly db: DataSource) {}

  /** The goal of the app's month and the revenue of the month so far. */
  async current(today: string): Promise<CurrentGoal> {
    const month = monthOf(today);
    const period = monthPeriod(month);
    const { start, end } = instants({ from: period.from, to: today });
    const [row] = await this.db.query(
      `select coalesce((select goal_cents from goals where month = $1), 0) as "goalCents",
              coalesce((select sum(total_cents) from sales where status = 'paid' and sold_at >= $2 and sold_at < $3), 0) as "revenueCents"`,
      [month, start, end],
    );
    return {
      month,
      goalCents: row.goalCents,
      revenueCents: row.revenueCents,
      dayOfMonth: Number(today.slice(8, 10)),
      daysInMonth: Number(period.to.slice(8, 10)),
    };
  }

  async save(month: string, goalCents: number): Promise<SavedGoal> {
    const [saved] = await this.db.query(
      `insert into goals (month, goal_cents) values ($1, $2)
       on conflict (month) do update set goal_cents = excluded.goal_cents
       returning month, goal_cents as "goalCents"`,
      [month, goalCents],
    );
    return saved;
  }
}
