import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** One of the four sales regions of the company. */
@Entity('regions')
export class Region {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: 'regions_pkey' })
  id: number;

  @Column({ type: 'text' })
  name: string;
}
