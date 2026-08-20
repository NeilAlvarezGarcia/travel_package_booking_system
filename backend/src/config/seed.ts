import { AppDataSource } from './data-source';
import { Package } from './package.entity';
import { PackageFlight } from './package-flight.entity';
import { PackageItem } from './package-item.entity';
import { v4 as uuidv4 } from 'uuid';

const cities = [
  'New York', 'Paris', 'Tokyo', 'London', 'Barcelona',
  'Rome', 'Sydney', 'Dubai', 'Cancun', 'Bali',
  'Santorini', 'Machu Picchu', 'Reykjavik', 'Marrakech', 'Bangkok',
];

const airlines = [
  'American Airlines', 'Delta', 'United', 'British Airways',
  'Air France', 'Lufthansa', 'Emirates', 'Qatar Airways',
  'Singapore Airlines', 'Cathay Pacific',
];

const hotelNames = [
  'Grand Plaza Hotel', 'Ocean View Resort', 'Mountain Lodge',
  'City Center Inn', 'Beachfront Paradise', 'Royal Palace Hotel',
  'Boutique Charm Stay', 'Luxury Suites', 'Historic Manor House',
];

const excursionNames = [
  'City Walking Tour', 'Sunset Cruise', 'Wine Tasting Experience',
  'Museum Day Pass', 'Adventure Hike', 'Cooking Class',
  'Helicopter Tour', 'Snorkeling Excursion', 'Cultural Show',
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateFlightNumber(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return letters[randomInt(0, 25)] + letters[randomInt(0, 25)] + randomInt(100, 9999);
}

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    const packageRepo = AppDataSource.getRepository(Package);
    const flightRepo = AppDataSource.getRepository(PackageFlight);
    const itemRepo = AppDataSource.getRepository(PackageItem);

    // Clear existing data
    await AppDataSource.query(
      'TRUNCATE TABLE package_items, package_flights, bookings, packages CASCADE',
    );

    console.log('Cleared existing data');

    const packageCount = randomInt(8, 12);
    console.log(`Creating ${packageCount} packages...`);

    for (let i = 0; i < packageCount; i++) {
      const startDate = randomDate(new Date('2026-09-01'), new Date('2026-12-31'));
      const durationDays = randomInt(3, 14);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + durationDays);

      const originCity = randomItem(cities);
      let destinationCity = randomItem(cities);
      while (destinationCity === originCity) {
        destinationCity = randomItem(cities);
      }

      const totalSeats = randomInt(10, 50);
      const availability = randomInt(0, totalSeats);
      const basePrice = randomInt(500, 5000);

      const pkg = packageRepo.create({
        name: `${originCity} to ${destinationCity} Adventure`,
        description: `Experience the magic of ${destinationCity} on this ${durationDays}-day journey from ${originCity}. Includes flights, accommodation, and curated experiences.`,
        base_price: basePrice,
        availability: availability,
        total_seats: totalSeats,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        duration_days: durationDays,
        status: 'active',
      });

      const savedPackage = await packageRepo.save(pkg);

      // Create outbound flights
      const outboundFlightCount = randomInt(1, 2);
      for (let f = 0; f < outboundFlightCount; f++) {
        const departure = new Date(startDate);
        departure.setHours(randomInt(6, 20), randomInt(0, 59));

        const arrival = new Date(departure);
        arrival.setHours(arrival.getHours() + randomInt(2, 14));

        const airline = randomItem(airlines);
        const flight = flightRepo.create({
          origin: originCity,
          destination: destinationCity,
          departure,
          arrival,
          airline,
          flight_number: generateFlightNumber(),
          order: f + 1,
          direction: 'outbound',
          package_id: savedPackage.id,
        });
        await flightRepo.save(flight);
      }

      // Create return flights
      const returnFlightCount = randomInt(1, 2);
      for (let f = 0; f < returnFlightCount; f++) {
        const departure = new Date(endDate);
        departure.setHours(randomInt(6, 20), randomInt(0, 59));

        const arrival = new Date(departure);
        arrival.setHours(arrival.getHours() + randomInt(2, 14));

        const airline = randomItem(airlines);
        const flight = flightRepo.create({
          origin: destinationCity,
          destination: originCity,
          departure,
          arrival,
          airline,
          flight_number: generateFlightNumber(),
          order: f + 1,
          direction: 'return',
          package_id: savedPackage.id,
        });
        await flightRepo.save(flight);
      }

      // Create package items
      const hotel = itemRepo.create({
        name: randomItem(hotelNames),
        description: `${randomInt(3, 5)}-star accommodation for ${durationDays} nights`,
        type: 'hotel',
        price: randomInt(80, 300),
        quantity: durationDays,
        package_id: savedPackage.id,
      });
      await itemRepo.save(hotel);

      const excursionCount = randomInt(1, 3);
      for (let e = 0; e < excursionCount; e++) {
        const excursion = itemRepo.create({
          name: randomItem(excursionNames),
          description: `Guided experience in ${destinationCity}`,
          type: 'excursion',
          price: randomInt(30, 150),
          quantity: 1,
          package_id: savedPackage.id,
        });
        await itemRepo.save(excursion);
      }

      // Add transfer
      const transfer = itemRepo.create({
        name: 'Airport Transfer',
        description: 'Round-trip airport transfers',
        type: 'transfer',
        price: randomInt(20, 80),
        quantity: 2,
        package_id: savedPackage.id,
      });
      await itemRepo.save(transfer);

      // Add meal plan
      const meal = itemRepo.create({
        name: 'Meal Plan',
        description: 'Daily breakfast included',
        type: 'meal',
        price: randomInt(15, 40),
        quantity: durationDays,
        package_id: savedPackage.id,
      });
      await itemRepo.save(meal);

      console.log(`Package ${i + 1}: ${savedPackage.name} (${availability}/${totalSeats} seats)`);
    }

    console.log('Seed completed successfully!');
    await AppDataSource.destroy();
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
