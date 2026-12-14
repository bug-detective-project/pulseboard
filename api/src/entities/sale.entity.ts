import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Customer } from './customer.entity';
import { SaleItem } from './sale-item.entity';
import { Seller } from './seller.entity';

export const SALE_STATUSES = ['paid', 'refunded'] as const;
export type SaleStatus = (typeof SALE_STATUSES)[number];

/** An order. Revenue counts only the paid ones; a refunded sale stays in the list, with its status. */
@Entity('sales')
@Unique('sales_number_key', ['number'])
export class Sale {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'sales_pkey' })
  id: number;

  /** The order number people quote: 'SO-160412'. */
  @Column({ type: 'text' })
  number: string;

  @Index('sales_customer_id_idx')
  @Column({ name: 'customer_id', type: 'integer' })
  customerId: number;

  @ManyToOne(() => Customer, { nullable: false })
  @JoinColumn({ name: 'customer_id', foreignKeyConstraintName: 'sales_customer_id_fkey' })
  customer: Customer;

  @Index('sales_seller_id_idx')
  @Column({ name: 'seller_id', type: 'integer' })
  sellerId: number;

  @ManyToOne(() => Seller, { nullable: false })
  @JoinColumn({ name: 'seller_id', foreignKeyConstraintName: 'sales_seller_id_fkey' })
  seller: Seller;

  @Index('sales_sold_at_idx')
  @Column({ name: 'sold_at', type: 'timestamptz' })
  soldAt: Date;

  @Column({ type: 'enum', enum: SALE_STATUSES, enumName: 'sale_status' })
  status: SaleStatus;

  /** The sum of the items, in cents. */
  @Column({ name: 'total_cents', type: 'integer' })
  totalCents: number;

  @OneToMany(() => SaleItem, (item) => item.sale)
  items: SaleItem[];
}
