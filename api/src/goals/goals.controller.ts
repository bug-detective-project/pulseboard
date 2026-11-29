import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiUnprocessableEntityResponse } from '@nestjs/swagger';
import { today } from '../clock';
import { invalidFields } from '../errors';
import { CurrentGoal, GoalInput, SavedGoal } from './goals.dto';
import { GoalsService } from './goals.service';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
/** The largest number the goal column holds. */
const MAX_CENTS = 2_147_483_647;

@Controller('goals')
export class GoalsController {
  constructor(private readonly goals: GoalsService) {}

  @Get('current')
  @ApiOkResponse({ type: CurrentGoal })
  current(): Promise<CurrentGoal> {
    return this.goals.current(today());
  }

  @Put(':month')
  @ApiBody({ type: GoalInput })
  @ApiOkResponse({ type: SavedGoal })
  @ApiUnprocessableEntityResponse({ description: 'The month or the goal is not valid; `fields` says which' })
  save(@Param('month') month: string, @Body() body: unknown): Promise<SavedGoal> {
    const fields: Record<string, string> = {};
    if (!MONTH.test(month)) {
      fields.month = 'Use a month like 2026-12';
    }
    const goalCents = typeof body === 'object' && body !== null ? (body as { goalCents?: unknown }).goalCents : undefined;
    const valid = typeof goalCents === 'number' && Number.isInteger(goalCents) && goalCents > 0 && goalCents <= MAX_CENTS;
    if (!valid && !fields.month) {
      fields.goalCents = 'Enter a whole number of cents above zero';
    }
    if (Object.keys(fields).length > 0) {
      throw invalidFields(fields);
    }
    return this.goals.save(month, goalCents as number);
  }
}
