import { ApiProperty } from '@nestjs/swagger';

class CustomerOwner {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;
}

export class CustomerRow {
  @ApiProperty()
  id: number;

  @ApiProperty()
  company: string;

  @ApiProperty()
  contact: string;

  @ApiProperty({ example: 'jose.alvarez@cafeanejo.com', description: 'The email of the contact' })
  email?: string;

  @ApiProperty()
  city: string;

  @ApiProperty({ example: 'OR', description: 'The two letters of the state' })
  state: string;

  @ApiProperty({ type: CustomerOwner, description: 'The seller who looks after the customer' })
  owner: CustomerOwner;

  @ApiProperty({ description: 'Paid sales in the last 12 months (365 days, today included)' })
  sales12m: number;

  @ApiProperty({ type: String, nullable: true, example: '2026-12-14', description: 'The day of the last paid sale; null when the customer never bought' })
  lastPurchase: string | null;

  @ApiProperty({ description: 'Paid revenue in the last 12 months' })
  revenue12mCents: number;
}

export class CustomerPage {
  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty({ example: 25 })
  pageSize: number;

  @ApiProperty({ type: [CustomerRow] })
  customers: CustomerRow[];
}

export interface CustomerFilters {
  q: string;
  ownerId?: number;
  regionId?: number;
  sort: 'name' | 'lastPurchase';
  dir: 'asc' | 'desc';
}
