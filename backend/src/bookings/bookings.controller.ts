import { Controller, Get, ConflictException, NotFoundException, Param, Post, Body } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './create-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  async create(@Body() dto: CreateBookingDto) {
    const result = await this.bookingsService.create(dto);

    if (!result.success) {
      throw new ConflictException({
        error: result.error,
        currentAvailability: result.currentAvailability,
      });
    }

    return result.booking;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const booking = await this.bookingsService.findOne(id);
    if (!booking) {
      throw new NotFoundException({ error: 'Booking not found' });
    }
    return booking;
  }
}
