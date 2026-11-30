import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { QueryReader } from '../query';
import { RegionList, SellerList } from './lookups.dto';

/** The lists the filters of the screens offer. */
@Controller()
export class LookupsController {
  constructor(private readonly db: DataSource) {}

  @Get('regions')
  @ApiOkResponse({ type: RegionList })
  async regions(): Promise<RegionList> {
    return { regions: await this.db.query('select id, name from regions order by id') };
  }

  @Get('sellers')
  @ApiQuery({ name: 'regionId', required: false, type: Number, description: 'Only the sellers of this region' })
  @ApiOkResponse({ type: SellerList })
  async sellers(@Query() query: Record<string, unknown>): Promise<SellerList> {
    const read = new QueryReader(query);
    const regionId = read.optionalPositive('regionId');
    read.done();
    const sellers = await this.db.query(
      `select se.id, se.name, r.name as region
       from sellers se
       join regions r on r.id = se.region_id
       where $1::int is null or se.region_id = $1
       order by se.name, se.id`,
      [regionId ?? null],
    );
    return { sellers };
  }
}
