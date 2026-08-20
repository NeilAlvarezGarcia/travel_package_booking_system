import { DataSource } from 'typeorm';
import { Package } from './package.entity';
import { PackageFlight } from './package-flight.entity';
import { PackageItem } from './package-item.entity';
import { Booking } from './booking.entity';
import { CreateInitialSchema1700000000000 } from './migrations/1700000000000-CreateInitialSchema';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'travel_booking',
  synchronize: false,
  logging: true,
  entities: [Package, PackageFlight, PackageItem, Booking],
  migrations: [CreateInitialSchema1700000000000],
});
