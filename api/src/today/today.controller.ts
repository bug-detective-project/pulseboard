import { Controller, Get } from '@nestjs/common';
import { TIME_ZONE, today } from '../clock';

/** The app's day: the screens count their periods from it. */
@Controller('today')
export class TodayController {
  @Get()
  get() {
    return { today: today(), timeZone: TIME_ZONE };
  }
}
