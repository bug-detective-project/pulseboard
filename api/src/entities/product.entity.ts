import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Something the company sells, at its list price in cents. */
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'products_pkey' })
  id: number;

  @Column({ type: 'text' })
  name: string;

  @Column({ name: 'price_cents', type: 'integer' })
  priceCents: number;
}
