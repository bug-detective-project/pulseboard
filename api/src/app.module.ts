import { Module } from '@nestjs/common';
import { DatabaseModule } from './db/database.module';
import { TodayController } from './today/today.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [TodayController],
})
export class AppModule {}
