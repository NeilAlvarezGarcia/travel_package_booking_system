import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { PackagesService } from './packages.service';

@Controller('packages')
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  @Get()
  findAll() {
    return this.packagesService.findAll();
  }

  @Get(':id/availability')
  checkAvailability(
    @Param('id') id: string,
    @Query('passengers') passengers?: string,
  ) {
    const count = parseInt(passengers as string) || 1;
    return this.packagesService.checkAvailability(id, count);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const pkg = await this.packagesService.findOne(id);
    if (!pkg) {
      throw new NotFoundException({ error: 'Package not found' });
    }
    return pkg;
  }
}
