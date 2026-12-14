import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import { TIME_ZONE, today } from '../clock';
import { Today } from '../lookups/lookups.dto';

/** The app's day: the screens count their periods from it. */
@Controller('today')
export class TodayController {
  @Get()
  @ApiOkResponse({ type: Today })
  get(): Today {
    return { today: today(), timeZone: TIME_ZONE };
  }
}
