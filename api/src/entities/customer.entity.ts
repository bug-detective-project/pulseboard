import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Seller } from './seller.entity';

/** A business that buys from the company. Its owner is the seller who looks after it. */
@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'customers_pkey' })
  id: number;

  @Column({ type: 'text' })
  company: string;

  @Column({ type: 'text' })
  contact: string;

  @Column({ type: 'text' })
  city: string;

  /** The two letters of the state: 'OR'. */
  @Column({ type: 'text' })
  state: string;

  @Column({ name: 'owner_id', type: 'integer' })
  ownerId: number;

  @ManyToOne(() => Seller, { nullable: false })
  @JoinColumn({ name: 'owner_id', foreignKeyConstraintName: 'customers_owner_id_fkey' })
  owner: Seller;
}
