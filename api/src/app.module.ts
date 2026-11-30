import { Module } from '@nestjs/common';
import { CustomersController } from './customers/customers.controller';
import { CustomersService } from './customers/customers.service';
import { DatabaseModule } from './db/database.module';
import { GoalsController } from './goals/goals.controller';
import { GoalsService } from './goals/goals.service';
import { LookupsController } from './lookups/lookups.controller';
import { NoticeService } from './notice/notice.service';
import { OverviewController } from './overview/overview.controller';
import { OverviewService } from './overview/overview.service';
import { ReportsController } from './reports/reports.controller';
import { ReportsService } from './reports/reports.service';
import { SalesController } from './sales/sales.controller';
import { SalesService } from './sales/sales.service';
import { TodayController } from './today/today.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [TodayController, LookupsController, OverviewController, SalesController, CustomersController, GoalsController, ReportsController],
  providers: [NoticeService, OverviewService, SalesService, CustomersService, GoalsService, ReportsService],
})
export class AppModule {}
