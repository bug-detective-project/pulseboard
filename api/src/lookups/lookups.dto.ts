import { ApiProperty } from '@nestjs/swagger';

class RegionItem {
  @ApiProperty()
  id: number;

  @ApiProperty({ example: 'West' })
  name: string;
}

export class RegionList {
  @ApiProperty({ type: [RegionItem] })
  regions: RegionItem[];
}

class SellerItem {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'The name of the region' })
  region: string;
}

export class SellerList {
  @ApiProperty({ type: [SellerItem], description: 'By name' })
  sellers: SellerItem[];
}

export class Today {
  @ApiProperty({ example: '2026-12-15', description: 'The app\'s day' })
  today: string;

  @ApiProperty({ example: 'America/Los_Angeles' })
  timeZone: string;
}
