import { Column, Entity, PrimaryColumn } from 'typeorm';

/** The revenue goal of a month, in cents. */
@Entity('goals')
export class Goal {
  /** 'YYYY-MM'. */
  @PrimaryColumn({ type: 'text', primaryKeyConstraintName: 'goals_pkey' })
  month: string;

  @Column({ name: 'goal_cents', type: 'integer' })
  goalCents: number;
}
