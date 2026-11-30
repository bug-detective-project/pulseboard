import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { today } from '../clock';
import { QueryReader } from '../query';
import { Overview } from './overview.dto';
import { OverviewService } from './overview.service';

const PERIODS = [7, 30, 90] as const;

@Controller('overview')
export class OverviewController {
  constructor(private readonly overview: OverviewService) {}

  @Get()
  @ApiQuery({ name: 'days', required: false, enum: [...PERIODS], description: 'The last 7, 30 or 90 days, today included; 30 when left out' })
  @ApiQuery({ name: 'regionId', required: false, type: Number, description: 'Only the sales of this region' })
  @ApiOkResponse({ type: Overview })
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
