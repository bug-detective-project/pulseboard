import { ApiProperty } from '@nestjs/swagger';

export class CurrentGoal {
  @ApiProperty({ example: '2026-12' })
  month: string;

  @ApiProperty({ description: '0 when the month has no goal' })
  goalCents: number;

  @ApiProperty({ description: 'Paid sales of the month up to the end of today' })
  revenueCents: number;

  @ApiProperty({ example: 15 })
  dayOfMonth: number;

  @ApiProperty({ example: 31 })
  daysInMonth: number;
}

export class GoalInput {
  @ApiProperty({ example: 42_000_000, description: 'A whole number of cents above zero' })
  goalCents: number;
}

export class SavedGoal {
  @ApiProperty({ example: '2026-12' })
  month: string;

  @ApiProperty()
  goalCents: number;
}
