import type { SaleStatus } from '../entities/sale.entity';

class SaleCustomer {
  id: number;
  company: string;
}

class SaleSeller {
  id: number;
  name: string;
  region: string;
}

export class SaleRow {
  id: number;
  number: string;
  soldAt: Date;
  customer: SaleCustomer;
  seller: SaleSeller;
  /** How many units, every line counted. */
  items: number;
  status: SaleStatus;
  totalCents: number;
}

export class SalePage {
  total: number;
  page: number;
  pageSize: number;
  /** The days of the period, both included. */
  from: string;
  to: string;
  sales: SaleRow[];
}

export class SaleLine {
  product: string;
  quantity: number;
  unitCents: number;
}

/** A sale with its lines. */
export class SaleDetail {
  id: number;
  number: string;
  soldAt: Date;
  customer: SaleCustomer;
  seller: SaleSeller;
  status: SaleStatus;
  totalCents: number;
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
