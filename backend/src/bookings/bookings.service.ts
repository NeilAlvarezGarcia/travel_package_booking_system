import { Injectable } from '@nestjs/common';
import { AppDataSource } from '../config/data-source';
import { Package } from '../config/package.entity';
import { PackageItem } from '../config/package-item.entity';
import { Booking } from '../config/booking.entity';
import { v4 as uuidv4 } from 'uuid';
import { PackagesService } from '../packages/packages.service';

@Injectable()
export class BookingsService {
  constructor(private readonly packagesService: PackagesService) {}

  async findOne(id: string): Promise<Booking | null> {
    const bookingRepo = AppDataSource.getRepository(Booking);
    return bookingRepo.findOne({ where: { id } });
  }

  async create(data: {
    packageId: string;
    passengers: number;
    passengerName: string;
    passengerEmail: string;
  }): Promise<{ success: boolean; booking?: Booking; error?: string; currentAvailability?: number }> {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const packageRepo = queryRunner.manager.getRepository(Package);
      const bookingRepo = queryRunner.manager.getRepository(Booking);

      // Lock the row and get current availability
      const pkg = await packageRepo
        .createQueryBuilder('package')
        .setLock('pessimistic_write')
        .where('package.id = :id', { id: data.packageId })
        .getOne();

      if (!pkg) {
        await queryRunner.rollbackTransaction();
        return { success: false, error: 'Package not found' };
      }

      // Re-check real availability in PostgreSQL
      if (pkg.availability < data.passengers) {
        await queryRunner.rollbackTransaction();
        return {
          success: false,
          error: `Not enough seats available. Requested: ${data.passengers}, Available: ${pkg.availability}`,
          currentAvailability: pkg.availability,
        };
      }

      // Decrement availability using conditional update
      const updateResult = await packageRepo
        .createQueryBuilder()
        .update(Package)
        .set({ availability: () => `availability - ${data.passengers}` })
        .where('id = :id', { id: data.packageId })
        .andWhere('availability >= :passengers', { passengers: data.passengers })
        .execute();

      if (updateResult.affected === 0) {
        await queryRunner.rollbackTransaction();
        const updatedPkg = await packageRepo.findOne({ where: { id: data.packageId } });
        return {
          success: false,
          error: `Not enough seats available. Requested: ${data.passengers}, Available: ${updatedPkg?.availability || 0}`,
          currentAvailability: updatedPkg?.availability || 0,
        };
      }

      // Create booking
      const bookingCode = `BK-${uuidv4().substring(0, 8).toUpperCase()}`;
      const items = await queryRunner.manager.find(PackageItem, { where: { package_id: data.packageId } });
      const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const booking = bookingRepo.create({
        code: bookingCode,
        passengers: data.passengers,
        total_price: (pkg.base_price + itemsTotal) * data.passengers,
        status: 'confirmed',
        package_id: data.packageId,
        passenger_name: data.passengerName,
        passenger_email: data.passengerEmail,
      });

      const savedBooking = await bookingRepo.save(booking);
      await queryRunner.commitTransaction();

      // Invalidate cache
      await this.packagesService.invalidateCache();

      return { success: true, booking: savedBooking };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
