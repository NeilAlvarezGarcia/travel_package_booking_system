import { DataSource } from 'typeorm';
import { Package } from './package.entity';
import { PackageFlight } from './package-flight.entity';
import { PackageItem } from './package-item.entity';
import { Booking } from './booking.entity';
import { CreateInitialSchema1700000000000 } from './migrations/1700000000000-CreateInitialSchema';
import { env } from './env';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: env.db.url,
  synchronize: false,
  logging: true,
  entities: [Package, PackageFlight, PackageItem, Booking],
  migrations: [CreateInitialSchema1700000000000],
});
