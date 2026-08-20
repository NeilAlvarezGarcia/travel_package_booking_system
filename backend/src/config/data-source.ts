import { DataSource } from 'typeorm';
import { Package } from './package.entity';
import { PackageFlight } from './package-flight.entity';
import { PackageItem } from './package-item.entity';
import { Booking } from './booking.entity';
import { CreateInitialSchema1700000000000 } from './migrations/1700000000000-CreateInitialSchema';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url:
    process.env.DB_URL ||
    'postgres://postgres:postgres@localhost:5432/travel_booking',
  synchronize: false,
  logging: true,
  entities: [Package, PackageFlight, PackageItem, Booking],
  migrations: [CreateInitialSchema1700000000000],
});
