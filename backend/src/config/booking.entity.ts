import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Package } from './package.entity';
import { DecimalTransformer } from './decimal.transformer';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column({ type: 'int' })
  passengers: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: DecimalTransformer })
  total_price: number;

  @Column({ default: 'confirmed' })
  status: string;

  @ManyToOne(() => Package, (pkg) => pkg.bookings)
  @JoinColumn({ name: 'package_id' })
  pkg: Package;

  @Column({ name: 'package_id' })
  package_id: string;

  @Column()
  passenger_name: string;

  @Column()
  passenger_email: string;

  @CreateDateColumn()
  created_at: Date;
}
