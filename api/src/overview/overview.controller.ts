import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { today } from '../clock';
import { QueryReader } from '../query';
import type { Overview } from './overview.dto';
import { OverviewService } from './overview.service';

const PERIODS = [7, 30, 90] as const;

@Controller('overview')
export class OverviewController {
  constructor(private readonly overview: OverviewService) {}

  @Get()
  get(@Query() query: Record<string, unknown>): Promise<Overview> {
    const read = new QueryReader(query);
    const days = PERIODS.find((option) => String(option) === (query.days ?? '30'));
    if (days === undefined) {
      throw new BadRequestException('The period is 7, 30 or 90 days');
    }
    const regionId = read.optionalPositive('regionId');
    read.done();
    return this.overview.overview(days, today(), regionId);
  }
}
