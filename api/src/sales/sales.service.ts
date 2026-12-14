import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TIME_ZONE } from '../clock';
import { instants, lastDays, type Period } from '../periods';
import { likePattern } from '../query';
import type { SaleDetail, SaleFilters, SaleLine, SalePage, SaleRow } from './sales.dto';

/** A row as the query gives it, before the customer and the seller become objects. */
interface FlatSale {
  id: number;
  number: string;
  soldAt: Date;
  status: SaleRow['status'];
  totalCents: number;
  items: number;
  customerId: number;
  company: string;
  sellerId: number;
  sellerName: string;
  region: string;
}

/** What the list and the page of a sale select, and from where. */
const SALE_COLUMNS = `
  s.id, s.number, s.sold_at as "soldAt", s.status, s.total_cents as "totalCents",
  c.id as "customerId", c.company, se.id as "sellerId", se.name as "sellerName", r.name as region`;
const SALE_TABLES = `
  from sales s
  join customers c on c.id = s.customer_id
  join sellers se on se.id = s.seller_id
  join regions r on r.id = se.region_id`;
const ITEMS_COLUMN = '(select sum(i.quantity) from sale_items i where i.sale_id = s.id)::int as items';

/** The WHERE of the filters, with its parameters. */
function filterSql(filters: SaleFilters, period: Period): { where: string; parameters: unknown[] } {
  const { start, end } = instants(period);
  const parameters: unknown[] = [start, end];
  const conditions = ['s.sold_at >= $1', 's.sold_at < $2'];
  const add = (condition: (placeholder: string) => string, value: unknown) => {
    parameters.push(value);
    conditions.push(condition(`$${parameters.length}`));
  };
  if (filters.sellerId !== undefined) {
    add((p) => `s.seller_id = ${p}`, filters.sellerId);
  }
  if (filters.status !== undefined) {
    add((p) => `s.status = ${p}`, filters.status);
  }
  if (filters.regionId !== undefined) {
    add((p) => `se.region_id = ${p}`, filters.regionId);
  }
  if (filters.q !== '') {
    add(
      (p) => `(unaccent(lower(s.number)) like unaccent(lower(${p})) escape '\\' or unaccent(lower(c.company)) like unaccent(lower(${p})) escape '\\')`,
      likePattern(filters.q),
    );
  }
  return { where: `where ${conditions.join(' and ')}`, parameters };
}

function orderSql(filters: SaleFilters): string {
  const direction = filters.dir === 'asc' ? 'asc' : 'desc';
  const column = filters.sort === 'total' ? 's.total_cents' : 's.sold_at';
  return `order by ${column} ${direction}, s.id ${direction}`;
}

type Refs = Pick<FlatSale, 'customerId' | 'company' | 'sellerId' | 'sellerName' | 'region'>;

/** A row of the query with its customer and its seller as objects. */
function nested<T extends Refs>({ customerId, company, sellerId, sellerName, region, ...sale }: T) {
  return { ...sale, customer: { id: customerId, company }, seller: { id: sellerId, name: sellerName, region } };
}

@Injectable()
export class SalesService {
  constructor(private readonly db: DataSource) {}

  async page(filters: SaleFilters, page: number, pageSize: number, today: string): Promise<SalePage> {
    const period = lastDays(filters.days, today);
    const { where, parameters } = filterSql(filters, period);
    const [{ total }] = await this.db.query(`select count(*) as total ${SALE_TABLES} ${where}`, parameters);
    const list: { id: number; number: string; soldAt: Date; status: SaleRow['status']; totalCents: number; customerId: number; sellerId: number }[]
      = await this.db.query(
        `select s.id, s.number, s.sold_at as "soldAt", s.status, s.total_cents as "totalCents", s.customer_id as "customerId", s.seller_id as "sellerId"
         ${SALE_TABLES}
         ${where}
         ${orderSql(filters)}
         limit $${parameters.length + 1} offset $${parameters.length + 2}`,
        [...parameters, pageSize, (page - 1) * pageSize],
      );
    // one query per sale keeps the memory low
    const rows: FlatSale[] = [];
    for (const sale of list) {
      const [customer] = await this.db.query('select company from customers where id = $1', [sale.customerId]);
      const [seller] = await this.db.query('select name, region_id as "regionId" from sellers where id = $1', [sale.sellerId]);
      const [region] = await this.db.query('select name from regions where id = $1', [seller.regionId]);
      const [{ items }] = await this.db.query('select coalesce(sum(quantity), 0)::int as items from sale_items where sale_id = $1', [sale.id]);
      rows.push({ ...sale, items, company: customer.company, sellerName: seller.name, region: region.name });
    }
    return { total, page, pageSize, from: period.from, to: period.to, sales: rows.map(nested) };
  }

  /** Every sale of the filters, as the rows of the CSV export. */
  async export(filters: SaleFilters, today: string): Promise<string[][]> {
    const { where, parameters } = filterSql(filters, lastDays(filters.days, today));
    const rows: { number: string; day: string; company: string; seller: string; items: number; status: string; totalCents: number }[]
      = await this.db.query(
        `select s.number, to_char(s.sold_at at time zone $${parameters.length + 1}, 'YYYY-MM-DD HH24:MI') as day, c.company,
                se.name as seller, ${ITEMS_COLUMN}, s.status, s.total_cents as "totalCents"
         ${SALE_TABLES}
         ${where}
         ${orderSql(filters)}`,
        [...parameters, TIME_ZONE],
      );
    return rows.map((row) => [
      row.number,
      row.day,
      row.company,
      row.seller,
      String(row.items),
      row.status === 'paid' ? 'Paid' : 'Refunded',
      (row.totalCents / 100).toFixed(2),
    ]);
  }

  /** A sale with its lines, or null when there is none with this id. */
  async find(id: number): Promise<SaleDetail | null> {
    const [sale]: Omit<FlatSale, 'items'>[] = await this.db.query(`select ${SALE_COLUMNS} ${SALE_TABLES} where s.id = $1`, [id]);
    if (!sale) {
      return null;
    }
    const items: SaleLine[] = await this.db.query(
      `select p.name as product, i.quantity, i.unit_cents as "unitCents"
       from sale_items i
       join products p on p.id = i.product_id
       where i.sale_id = $1
       order by i.id`,
      [id],
    );
    return { ...nested(sale), items };
  }
}
