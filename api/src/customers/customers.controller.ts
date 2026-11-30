import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { today } from '../clock';
import { DIRECTION_MESSAGE, DIRECTIONS, QueryReader } from '../query';
import { CustomerPage } from './customers.dto';
import { CustomersService } from './customers.service';

const SORTS = ['name', 'lastPurchase'] as const;

@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  @ApiQuery({ name: 'q', required: false, description: 'Words that must all appear in the company, the contact or the city, whatever the accents and the capitals' })
  @ApiQuery({ name: 'ownerId', required: false, type: Number })
  @ApiQuery({ name: 'regionId', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number, description: '25 customers a page' })
  @ApiQuery({ name: 'sort', required: false, enum: [...SORTS] })
  @ApiQuery({ name: 'dir', required: false, enum: DIRECTIONS, description: 'asc by name and desc by last purchase when left out' })
  @ApiOkResponse({ type: CustomerPage })
  list(@Query() query: Record<string, unknown>): Promise<CustomerPage> {
    const read = new QueryReader(query);
    const sort = read.oneOf('sort', SORTS, 'name', 'Choose name or lastPurchase');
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
