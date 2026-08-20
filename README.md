# Travel Booking System

A full-stack travel package booking system built with NestJS, Next.js, PostgreSQL, and Redis.

## Features

- **Package Listing**: Browse available travel packages with Redis caching (15-min TTL)
- **Package Detail**: View flight schedules, included items, and pricing
- **Availability Check**: Query real-time availability for a specific package
- **Booking System**: Book packages with real-time availability validation
- **Race Condition Handling**: Uses pessimistic locking and conditional updates to prevent overselling
- **Cache Invalidation**: Booking creation invalidates the package list cache to keep data fresh

## Tech Stack

- **Backend**: NestJS 10 on Express, Node.js 20+, TypeScript
- **Frontend**: Next.js 14 (App Router) with React 18 and TypeScript
- **Database**: PostgreSQL 16 with TypeORM 0.3
- **Cache**: Redis 7 via ioredis with 15-minute TTL
- **Validation**: class-validator / class-transformer
- **Containerization**: Docker Compose

## Quick Start with Docker

```bash
# Clone the repository
git clone <repository-url>
cd travel-booking

# Start all services
docker compose up

# In a separate terminal, run migrations and seed data
docker compose exec backend npm run migration:run
docker compose exec backend npm run seed
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Manual Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Redis 7+

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp ../.env.example .env

# Create database
createdb travel_booking

# Run migrations
npm run migration:run

# Seed data
npm run seed

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/packages | List all packages (Redis cached) |
| GET | /api/packages/:id | Get package details |
| GET | /api/packages/:id/availability | Check availability |
| POST | /api/bookings | Create a booking |

## Environment Variables

See `.env.example` for all required environment variables.

## Database Schema

- **packages**: Travel packages with availability tracking
- **package_flights**: Flight details for each package
- **package_items**: Included items (hotels, excursions, etc.)
- **bookings**: Booking records with passenger info

## Design Decisions

1. **Pessimistic Locking**: Uses `SELECT ... FOR UPDATE` to prevent race conditions during booking
2. **Conditional UPDATE**: Availability is decremented with `WHERE availability >= :quantity` as an additional safeguard
3. **Cache Invalidation**: Booking creation invalidates the package list cache to ensure fresh data
4. **UUID Primary Keys**: All entities use UUIDs for better distributed system support

## AI-First Reflection

I used [opencode](https://opencode.ai) as my AI coding agent for the following parts:

**Migration & Schema Design**: I asked for help designing the database schema to support travel packages, flights, items, and bookings. The AI suggested using separate tables for flights and items with foreign keys, which I adopted.

**Caching Strategy**: I discussed Redis caching patterns with the AI. We settled on a 15-minute TTL with cache invalidation on booking creation to maintain data consistency.

**Race Condition Handling**: The AI recommended using pessimistic locking (`SELECT ... FOR UPDATE`) combined with conditional updates to prevent overselling. This was the approach I implemented.

**Frontend Design**: I used AI to help design the UI components, including the passenger selector and booking flow. The skeleton loading states and responsive layout suggestions came from the AI.

**What I Changed**: The AI initially suggested using optimistic locking with version columns, but I preferred pessimistic locking for this use case since booking accuracy is critical. I also modified the error handling to provide clearer user feedback when availability changes.

**Autonomous Decisions**: I would autonomously decide to use PostgreSQL over MongoDB for this use case due to the relational nature of the data and the need for transactional integrity during bookings. I would also implement proper input validation and rate limiting without needing approval.
