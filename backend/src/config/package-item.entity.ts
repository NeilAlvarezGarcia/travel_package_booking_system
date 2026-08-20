import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Package } from './package.entity';
import { DecimalTransformer } from './decimal.transformer';

@Entity('package_items')
export class PackageItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column()
  type: string; // 'flight', 'hotel', 'transfer', 'excursion', 'meal', 'insurance'

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: DecimalTransformer })
  price: number;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @ManyToOne(() => Package, (pkg) => pkg.items)
  @JoinColumn({ name: 'package_id' })
  pkg: Package;

  @Column({ name: 'package_id' })
  package_id: string;
}
