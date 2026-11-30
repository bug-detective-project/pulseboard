import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
import { Sale } from './sale.entity';

/** A line of a sale: a product, how many, and the price of one when it was sold. */
@Entity('sale_items')
export class SaleItem {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'sale_items_pkey' })
  id: number;

  @Index('sale_items_sale_id_idx')
  @Column({ name: 'sale_id', type: 'integer' })
  saleId: number;

  @ManyToOne(() => Sale, (sale) => sale.items, { nullable: false })
  @JoinColumn({ name: 'sale_id', foreignKeyConstraintName: 'sale_items_sale_id_fkey' })
  sale: Sale;

  @Column({ name: 'product_id', type: 'integer' })
  productId: number;

  @ManyToOne(() => Product, { nullable: false })
  @JoinColumn({ name: 'product_id', foreignKeyConstraintName: 'sale_items_product_id_fkey' })
  product: Product;

  @Column({ type: 'integer' })
  quantity: number;

  @Column({ name: 'unit_cents', type: 'integer' })
  unitCents: number;
}
