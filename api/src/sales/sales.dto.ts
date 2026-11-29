import { ApiProperty } from '@nestjs/swagger';
import { SALE_STATUSES, type SaleStatus } from '../entities/sale.entity';

class SaleCustomer {
  @ApiProperty()
  id: number;

  @ApiProperty()
  company: string;
}

class SaleSeller {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'The name of the region' })
  region: string;
}

export class SaleRow {
  @ApiProperty()
  id: number;

  @ApiProperty({ example: 'SO-160412' })
  number: string;

  @ApiProperty({ type: String, format: 'date-time' })
  soldAt: Date;

  @ApiProperty({ type: SaleCustomer })
  customer: SaleCustomer;

  @ApiProperty({ type: SaleSeller })
  seller: SaleSeller;

  @ApiProperty({ description: 'How many units, every line counted' })
  items: number;

  @ApiProperty({ enum: SALE_STATUSES })
  status: SaleStatus;

  @ApiProperty()
  totalCents: number;
}

export class SalePage {
  @ApiProperty({ description: 'Sales of the filters, on every page' })
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty({ enum: [50, 100, 200] })
  pageSize: number;

  @ApiProperty({ example: '2026-09-17', description: 'The first day of the period' })
  from: string;

  @ApiProperty({ example: '2026-12-15', description: 'The last day of the period' })
  to: string;

  @ApiProperty({ type: [SaleRow] })
  sales: SaleRow[];
}

export class SaleLine {
  @ApiProperty({ description: 'The name of the product' })
  product: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty({ description: 'The price of one unit when it was sold' })
  unitCents: number;
}

/** A sale with its lines. */
export class SaleDetail {
  @ApiProperty()
  id: number;

  @ApiProperty({ example: 'SO-160412' })
  number: string;

  @ApiProperty({ type: String, format: 'date-time' })
  soldAt: Date;

  @ApiProperty({ type: SaleCustomer })
  customer: SaleCustomer;

  @ApiProperty({ type: SaleSeller })
  seller: SaleSeller;

  @ApiProperty({ enum: SALE_STATUSES })
  status: SaleStatus;

  @ApiProperty()
  totalCents: number;

  @ApiProperty({ type: [SaleLine] })
  items: SaleLine[];
}

/** What the list and the export are asked for. */
export interface SaleFilters {
  days: number;
  sellerId?: number;
  status?: SaleStatus;
  q: string;
  sort: 'date' | 'total';
  dir: 'asc' | 'desc';
  regionId?: number;
}
