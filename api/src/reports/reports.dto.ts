import { ApiProperty } from '@nestjs/swagger';

export class SellerRow {
  @ApiProperty()
  sellerId: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'The name of the region' })
  region: string;

  @ApiProperty({ description: 'Paid sales' })
  sales: number;

  @ApiProperty()
  revenueCents: number;

  @ApiProperty()
  averageCents: number;

  @ApiProperty({ description: 'Share of the revenue, in percent with one decimal' })
  sharePercent: number;
}

export class RegionRow {
  @ApiProperty()
  regionId: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Sellers of the region with a paid sale in the period' })
  sellers: number;

  @ApiProperty()
  revenueCents: number;

  @ApiProperty({ description: 'Share of the revenue, in percent with one decimal' })
  sharePercent: number;
}

export class SalesReport {
  @ApiProperty({ example: '2026-11-01' })
  from: string;

  @ApiProperty({ example: '2026-11-30' })
  to: string;

  @ApiProperty({ description: 'Paid sales only: the sum of the rows by seller' })
  revenueCents: number;

  @ApiProperty({ description: 'Paid sales only: the sum of the rows by seller' })
  sales: number;

  @ApiProperty({ description: '0 when the period has no sale' })
  averageCents: number;

  @ApiProperty({ description: 'The refunded sales of the period, never counted in the revenue' })
  refundedCents: number;

  @ApiProperty()
  refundedSales: number;

  @ApiProperty({ type: Number, nullable: true, description: 'The revenue of the month before; null for the year to date and for everything' })
  previousRevenueCents: number | null;

  @ApiProperty({ type: [SellerRow], description: 'The highest revenue first' })
  bySeller: SellerRow[];

  @ApiProperty({ type: [RegionRow], description: 'The highest revenue first' })
  byRegion: RegionRow[];
}

/** A month ('2026-11'), the year to date or everything since the first sale. */
export type ReportPeriod = { month: string } | 'ytd' | 'all';
