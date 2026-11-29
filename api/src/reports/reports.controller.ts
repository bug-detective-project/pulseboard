import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiOkResponse, ApiProduces, ApiQuery } from '@nestjs/swagger';
import type { Response } from 'express';
import { monthOf, today } from '../clock';
import { toCsv } from '../csv';
import { previousMonth } from '../periods';
import { QueryReader } from '../query';
import type { ReportPeriod } from './reports.dto';
import { SalesReport } from './reports.dto';
import { ReportsService } from './reports.service';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** The period of the request; without one, the last whole month before the app's day. */
function readPeriod(read: QueryReader, day: string): ReportPeriod {
  const value = read.text('period');
  if (value === '') {
    return { month: previousMonth(monthOf(day)) };
  }
  if (value === 'ytd' || value === 'all') {
    return value;
  }
  if (MONTH.test(value)) {
    return { month: value };
  }
  read.reject('period', 'Choose a month like 2026-11, ytd or all');
  return 'all';
}

const PERIOD_QUERY = { name: 'period', required: false, description: 'A month (2026-11), ytd or all; the month before the app\'s month when left out' };
const REGION_QUERY = { name: 'regionId', required: false, type: Number, description: 'Only the sellers of this region' };

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('sales')
  @ApiQuery(PERIOD_QUERY)
  @ApiQuery(REGION_QUERY)
  @ApiOkResponse({ type: SalesReport })
  sales(@Query() query: Record<string, unknown>): Promise<SalesReport> {
    const day = today();
    const read = new QueryReader(query);
    const period = readPeriod(read, day);
    const regionId = read.optionalPositive('regionId');
    read.done();
    return this.reports.salesReport(period, day, regionId);
  }

  @Get('sales.csv')
  @ApiQuery(PERIOD_QUERY)
  @ApiQuery(REGION_QUERY)
  @ApiProduces('text/csv')
  @ApiOkResponse({ description: 'One line a seller, then the line of all sellers', schema: { type: 'string' } })
  async csv(@Query() query: Record<string, unknown>, @Res() response: Response): Promise<void> {
    const day = today();
    const read = new QueryReader(query);
    const period = readPeriod(read, day);
    const regionId = read.optionalPositive('regionId');
    read.done();
    const report = await this.reports.salesReport(period, day, regionId);
    const dollars = (cents: number) => (cents / 100).toFixed(2);
    const rows = report.bySeller.map((row) => [
      row.name,
      row.region,
      String(row.sales),
      dollars(row.revenueCents),
      dollars(row.averageCents),
      row.sharePercent.toFixed(1),
    ]);
    rows.push(['All sellers', '', String(report.sales), dollars(report.revenueCents), dollars(report.averageCents), report.sales === 0 ? '0.0' : '100.0']);
    const name = typeof period === 'object' ? period.month : period;
    response
      .type('text/csv; charset=utf-8')
      .set('Content-Disposition', `attachment; filename="report-${name}.csv"`)
      .send(toCsv(['Seller', 'Region', 'Sales', 'Revenue', 'Average', 'Share'], rows));
  }
}
