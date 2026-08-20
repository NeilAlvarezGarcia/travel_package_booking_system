import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { AppDataSource } from '../config/data-source';
import { Package } from '../config/package.entity';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const CACHE_KEY = 'packages:list';
const CACHE_TTL = parseInt(process.env.REDIS_CACHE_TTL_SECONDS || '900');

@Injectable()
export class PackagesService {
  async findAll(): Promise<{ data: Package[]; cached: boolean; cachedAt?: string }> {
    const cachedData = await redis.get(CACHE_KEY);
    const cachedAtKey = `${CACHE_KEY}:cachedAt`;

    if (cachedData) {
      const cachedAt = await redis.get(cachedAtKey);
      return {
        data: JSON.parse(cachedData),
        cached: true,
        cachedAt: cachedAt || undefined,
      };
    }

    const packageRepo = AppDataSource.getRepository(Package);
    const packages = await packageRepo.find({
      relations: ['flights', 'items'],
      order: { created_at: 'DESC' },
    });

    await redis.set(CACHE_KEY, JSON.stringify(packages), 'EX', CACHE_TTL);
    await redis.set(cachedAtKey, new Date().toISOString(), 'EX', CACHE_TTL);

    return {
      data: packages,
      cached: false,
      cachedAt: new Date().toISOString(),
    };
  }

  async findOne(id: string): Promise<Package | null> {
    const packageRepo = AppDataSource.getRepository(Package);
    return packageRepo.findOne({
      where: { id },
      relations: ['flights', 'items'],
    });
  }

  async checkAvailability(packageId: string, passengers: number): Promise<{ available: boolean; currentAvailability: number }> {
    const packageRepo = AppDataSource.getRepository(Package);
    const pkg = await packageRepo.findOne({ where: { id: packageId } });

    if (!pkg) {
      return { available: false, currentAvailability: 0 };
    }

    return {
      available: pkg.availability >= passengers,
      currentAvailability: pkg.availability,
    };
  }

  async invalidateCache(): Promise<void> {
    await redis.del(CACHE_KEY, `${CACHE_KEY}:cachedAt`);
  }
}
