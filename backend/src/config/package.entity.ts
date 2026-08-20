import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { PackageFlight } from './package-flight.entity';
import { PackageItem } from './package-item.entity';
import { Booking } from './booking.entity';
import { DecimalTransformer } from './decimal.transformer';

@Entity('packages')
export class Package {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: DecimalTransformer })
  base_price: number;

  @Column({ type: 'int' })
  availability: number;

  @Column({ type: 'int' })
  total_seats: number;

  @Column({ type: 'date' })
  start_date: string;

  @Column({ type: 'date' })
  end_date: string;

  @Column({ type: 'int' })
  duration_days: number;

  @Column({ default: 'active' })
  status: string;

  @OneToMany(() => PackageFlight, (pf) => pf.pkg, { cascade: true })
  flights: PackageFlight[];

  @OneToMany(() => PackageItem, (pi) => pi.pkg, { cascade: true })
  items: PackageItem[];

  @OneToMany(() => Booking, (b) => b.pkg)
  bookings: Booking[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
