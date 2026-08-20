import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Package } from './package.entity';

@Entity('package_flights')
export class PackageFlight {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  origin: string;

  @Column()
  destination: string;

  @Column({ type: 'timestamp' })
  departure: Date;

  @Column({ type: 'timestamp' })
  arrival: Date;

  @Column()
  airline: string;

  @Column()
  flight_number: string;

  @Column({ type: 'int' })
  order: number;

  @Column()
  direction: string; // 'outbound' or 'return'

  @ManyToOne(() => Package, (pkg) => pkg.flights)
  @JoinColumn({ name: 'package_id' })
  pkg: Package;

  @Column({ name: 'package_id' })
  package_id: string;
}
