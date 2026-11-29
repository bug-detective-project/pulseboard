import { Controller, Get, Query } from '@nestjs/common';
import { today } from '../clock';
import { DIRECTION_MESSAGE, DIRECTIONS, QueryReader } from '../query';
import type { CustomerPage } from './customers.dto';
import { CustomersService } from './customers.service';

@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  list(@Query() query: Record<string, unknown>): Promise<CustomerPage> {
    const read = new QueryReader(query);
    const sort = read.oneOf('sort', ['name', 'lastPurchase'] as const, 'name', 'Choose name or lastPurchase');
    const filters = {
      q: read.text('q'),
      ownerId: read.optionalPositive('ownerId'),
      regionId: read.optionalPositive('regionId'),
      sort,
      // A name list starts at A; a list by last purchase starts with the most recent.
      dir: read.oneOf('dir', DIRECTIONS, sort === 'name' ? 'asc' : 'desc', DIRECTION_MESSAGE),
    };
    const page = read.positive('page', 1);
    read.done();
    return this.customers.page(filters, page, today());
  }
}
