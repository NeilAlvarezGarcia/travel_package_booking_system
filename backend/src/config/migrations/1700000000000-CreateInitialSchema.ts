import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitialSchema1700000000000 implements MigrationInterface {
  name = 'CreateInitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS packages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        base_price DECIMAL(10,2) NOT NULL,
        availability INT NOT NULL,
        total_seats INT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        duration_days INT NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS package_flights (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        origin VARCHAR(100) NOT NULL,
        destination VARCHAR(100) NOT NULL,
        departure TIMESTAMP NOT NULL,
        arrival TIMESTAMP NOT NULL,
        airline VARCHAR(100) NOT NULL,
        flight_number VARCHAR(50) NOT NULL,
        "order" INT NOT NULL,
        direction VARCHAR(20) NOT NULL,
        package_id UUID NOT NULL,
        FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS package_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        type VARCHAR(50) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        quantity INT DEFAULT 1,
        package_id UUID NOT NULL,
        FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
      );
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        code VARCHAR(50) UNIQUE NOT NULL,
        passengers INT NOT NULL,
        total_price DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) DEFAULT 'confirmed',
        package_id UUID NOT NULL,
        passenger_name VARCHAR(255) NOT NULL,
        passenger_email VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS bookings;');
    await queryRunner.query('DROP TABLE IF EXISTS package_items;');
    await queryRunner.query('DROP TABLE IF EXISTS package_flights;');
    await queryRunner.query('DROP TABLE IF EXISTS packages;');
  }
}
