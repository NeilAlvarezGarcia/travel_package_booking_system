import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitialSchema1700000000000 implements MigrationInterface {
  name = 'CreateInitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";
    `);

    await queryRunner.query(`
      CREATE TABLE packages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        base_price DECIMAL(10,2) NOT NULL,
        availability INT NOT NULL,
        total_seats INT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        duration_days INT NOT NULL,
        status VARCHAR(50) DEFAULT 'active' NOT NULL CHECK (status IN ('active', 'inactive', 'draft', 'archived')),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_packages_status ON packages(status);
    `);

    await queryRunner.query(`
      CREATE TABLE package_flights (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        origin VARCHAR(100) NOT NULL,
        destination VARCHAR(100) NOT NULL,
        departure TIMESTAMPTZ NOT NULL,
        arrival TIMESTAMPTZ NOT NULL,
        airline VARCHAR(100) NOT NULL,
        flight_number VARCHAR(50) NOT NULL,
        "order" INT NOT NULL,
        direction VARCHAR(20) NOT NULL CHECK (direction IN ('outbound', 'return')),
        package_id UUID NOT NULL,
        FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_package_flights_package_id ON package_flights(package_id);
    `);

    await queryRunner.query(`
      CREATE TABLE package_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        type VARCHAR(50) NOT NULL CHECK (type IN ('flight', 'hotel', 'transfer', 'excursion', 'meal', 'insurance')),
        price DECIMAL(10,2) NOT NULL,
        quantity INT DEFAULT 1 NOT NULL,
        package_id UUID NOT NULL,
        FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_package_items_package_id ON package_items(package_id);
    `);

    await queryRunner.query(`
      CREATE TABLE bookings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(50) UNIQUE NOT NULL,
        passengers INT NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'confirmed' NOT NULL CHECK (status IN ('confirmed', 'cancelled', 'pending')),
        package_id UUID NOT NULL,
        passenger_name VARCHAR(255) NOT NULL,
        passenger_email VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_bookings_package_id ON bookings(package_id);
    `);

    await queryRunner.query(`
      CREATE INDEX idx_bookings_code ON bookings(code);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS idx_bookings_code;');
    await queryRunner.query('DROP INDEX IF EXISTS idx_bookings_package_id;');
    await queryRunner.query('DROP INDEX IF EXISTS idx_package_items_package_id;');
    await queryRunner.query('DROP INDEX IF EXISTS idx_package_flights_package_id;');
    await queryRunner.query('DROP INDEX IF EXISTS idx_packages_status;');
    await queryRunner.query('DROP TABLE IF EXISTS bookings;');
    await queryRunner.query('DROP TABLE IF EXISTS package_items;');
    await queryRunner.query('DROP TABLE IF EXISTS package_flights;');
    await queryRunner.query('DROP TABLE IF EXISTS packages;');
    await queryRunner.query('DROP EXTENSION IF EXISTS "pgcrypto";');
  }
}
