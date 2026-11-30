import { Controller, Get, Header, HttpStatus, Param, Query } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiProduces, ApiQuery } from '@nestjs/swagger';
import { today } from '../clock';
import { toCsv } from '../csv';
import { SALE_STATUSES } from '../entities/sale.entity';
import { ApiError } from '../errors';
import { DIRECTION_MESSAGE, DIRECTIONS, QueryReader } from '../query';
import { SaleDetail, type SaleFilters, SalePage } from './sales.dto';
import { SalesService } from './sales.service';

/** An id the integer column can hold; anything else is a sale that does not exist. */
const SALE_ID = /^[1-9]\d{0,8}$/;

const DAYS = [7, 30, 90, 365] as const;
const SORTS = ['date', 'total'] as const;

function readFilters(read: QueryReader): SaleFilters {
  return {
    days: read.numberOneOf('days', DAYS, 90, 'Choose 7, 30, 90 or 365 days'),
    sellerId: read.optionalPositive('sellerId'),
    status: read.optionalOneOf('status', SALE_STATUSES, 'Choose paid or refunded'),
    q: read.text('q'),
    sort: read.oneOf('sort', SORTS, 'date', 'Choose date or total'),
    dir: read.oneOf('dir', DIRECTIONS, 'desc', DIRECTION_MESSAGE),
    regionId: read.optionalPositive('regionId'),
  };
}

/** The parameters the list and the export share. */
function FilterQueries(): MethodDecorator {
  return (target, key, descriptor) => {
    const queries = [
      { name: 'days', required: false, enum: [...DAYS], description: 'The last days, today included; 90 when left out' },
      { name: 'sellerId', required: false, type: Number },
      { name: 'status', required: false, enum: SALE_STATUSES },
      { name: 'q', required: false, description: 'Part of the order number or of the company, whatever the accents and the capitals' },
      { name: 'sort', required: false, enum: [...SORTS] },
      { name: 'dir', required: false, enum: DIRECTIONS, description: 'desc when left out' },
      { name: 'regionId', required: false, type: Number, description: 'Only the sales of this region' },
    ];
    for (const query of queries) {
      ApiQuery(query)(target, key, descriptor);
    }
  };
}

@Controller()
export class SalesController {
  constructor(private readonly sales: SalesService) {}

  @Get('sales')
  @FilterQueries()
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, enum: [50, 100, 200] })
  @ApiOkResponse({ type: SalePage })
  list(@Query() query: Record<string, unknown>): Promise<SalePage> {
    const read = new QueryReader(query);
    const filters = readFilters(read);
    const page = read.positive('page', 1);
    const pageSize = read.numberOneOf('pageSize', [50, 100, 200], 50, 'Choose 50, 100 or 200 rows');
    read.done();
    return this.sales.page(filters, page, pageSize, today());
  }

  @Get('sales.csv')
  @FilterQueries()
  @ApiProduces('text/csv')
  @ApiOkResponse({ description: 'Every sale of the filters, one line each', schema: { type: 'string' } })
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="sales.csv"')
  async csv(@Query() query: Record<string, unknown>): Promise<string> {
    const read = new QueryReader(query);
    const filters = readFilters(read);
    read.done();
    const rows = await this.sales.export(filters, today());
    return toCsv(['Order', 'Date', 'Customer', 'Seller', 'Items', 'Status', 'Total'], rows);
  }

  @Get('sales/:id')
  @ApiOkResponse({ type: SaleDetail })
  @ApiNotFoundResponse({ description: 'No sale has this id' })
  async one(@Param('id') id: string): Promise<SaleDetail> {
    const sale = SALE_ID.test(id) ? await this.sales.find(Number(id)) : null;
    if (!sale) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Sale not found');
    }
    return sale;
  }
}
