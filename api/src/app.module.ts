import { Module } from '@nestjs/common';
import { TodayController } from './today/today.controller';

@Module({
  controllers: [TodayController],
})
export class AppModule {}
