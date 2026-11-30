import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Region } from './region.entity';

/** A salesperson, who sells in one region. */
@Entity('sellers')
export class Seller {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'sellers_pkey' })
  id: number;

  @Column({ type: 'text' })
  name: string;

  @Column({ name: 'region_id', type: 'integer' })
  regionId: number;

  @ManyToOne(() => Region, { nullable: false })
  @JoinColumn({ name: 'region_id', foreignKeyConstraintName: 'sellers_region_id_fkey' })
  region: Region;
}
