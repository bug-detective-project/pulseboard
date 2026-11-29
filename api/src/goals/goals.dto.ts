export class CurrentGoal {
  /** 'YYYY-MM'. */
  month: string;
  /** 0 when the month has no goal. */
  goalCents: number;
  /** Paid sales of the month up to the end of today. */
  revenueCents: number;
  dayOfMonth: number;
  daysInMonth: number;
}

export class SavedGoal {
  month: string;
  goalCents: number;
}
