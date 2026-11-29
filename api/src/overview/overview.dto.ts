import { ApiProperty } from '@nestjs/swagger';

export class OverviewTotals {
  @ApiProperty({ description: 'Paid sales only' })
  revenueCents: number;

  @ApiProperty({ description: 'Paid sales only' })
  sales: number;

  @ApiProperty({ description: '0 when the period has no sale' })
  averageCents: number;
}

/** A day that had at least one paid sale; the screen fills in the others. */
export class OverviewDay {
  @ApiProperty({ example: '2026-12-01' })
  day: string;

  @ApiProperty()
  revenueCents: number;

  @ApiProperty()
  sales: number;
}

export class TopSeller {
  @ApiProperty()
  sellerId: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'The name of the region' })
  region: string;

  @ApiProperty()
  sales: number;

  @ApiProperty()
  revenueCents: number;
}

export class RegionRevenue {
  @ApiProperty()
  regionId: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  revenueCents: number;
}

export class LatestSale {
  @ApiProperty()
  id: number;

  @ApiProperty({ example: 'SO-160412' })
  number: string;

  @ApiProperty({ description: 'The company' })
  customer: string;

  @ApiProperty({ description: 'The name of the seller' })
  seller: string;

  @ApiProperty({ description: 'How many units, every line counted' })
  items: number;

  @ApiProperty({ type: String, format: 'date-time' })
  soldAt: Date;

  @ApiProperty()
  totalCents: number;
}

export class NoticeBody {
  @ApiProperty({ example: 'Quarter close on Friday.' })
  title: string;

  @ApiProperty({ example: 'Orders booked after Dec 18 count toward the first quarter.' })
  text: string;
}

export class Overview extends OverviewTotals {
  @ApiProperty({ example: '2026-11-16' })
  from: string;

  @ApiProperty({ example: '2026-12-15' })
  to: string;

  @ApiProperty({ type: OverviewTotals, description: 'The period of the same length before this one' })
  previous: OverviewTotals;

  @ApiProperty({ type: [OverviewDay], description: 'Only the days that had a paid sale, in order' })
  byDay: OverviewDay[];

  @ApiProperty({ type: [TopSeller], description: 'The four highest revenues' })
  topSellers: TopSeller[];

  @ApiProperty({ type: [RegionRevenue] })
  byRegion: RegionRevenue[];

  @ApiProperty({ type: [LatestSale], description: 'The five latest paid sales' })
  latest: LatestSale[];

  @ApiProperty({ type: NoticeBody, nullable: true, description: 'The quarter close notice, the week before it' })
  notice: NoticeBody | null;
}
