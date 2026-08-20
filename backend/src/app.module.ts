import { Module } from '@nestjs/common';
import { PackagesModule } from './packages/packages.module';
import { BookingsModule } from './bookings/bookings.module';
import { HealthController } from './health.controller';

@Module({
  imports: [PackagesModule, BookingsModule],
  controllers: [HealthController],
})
export class AppModule {}
