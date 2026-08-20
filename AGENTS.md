# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project Overview

Full-stack travel package booking system (Senior Full Stack Developer Technical Assessment).

- **Backend** (`backend/`): Node.js 20+, NestJS 10 on Express, TypeORM 0.3, PostgreSQL 16, Redis 7 (ioredis) caching with 15-min TTL. Plain TypeScript compiled with `tsc`; runs via `ts-node-dev` in dev.
- **Frontend** (`frontend/`): Next.js 14 (App Router), React 18, TypeScript. Path alias `@/*` → `./src/*`.
- **Infrastructure**: Docker Compose (postgres, redis, backend :3001, frontend :3000).

Domain concepts: travel packages with flights/items, bookings with real-time availability validation. Race conditions are handled with pessimistic locking (`SELECT ... FOR UPDATE`) plus conditional updates (`WHERE availability >= :quantity`). Booking creation invalidates the package list cache. All entities use UUID primary keys.

## Commands

Package manager is **npm** (both workspaces have their own `package-lock.json`). Run backend/frontend commands from inside those directories.

### Everything via Docker

```bash
docker compose up                                    # start postgres, redis, backend, frontend
docker compose exec backend npm run migration:run    # apply migrations
docker compose exec backend npm run seed             # seed data
```

### Backend (`cd backend`)

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server with hot reload (port 3001) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled `dist/main.js` |
| `npm run migration:run` | Run TypeORM migrations |
| `npm run seed` | Seed database |

### Frontend (`cd frontend`)

| Command | Purpose |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server (port 3000) |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | ESLint via Next.js (no eslint config installed yet; `next lint` will offer to set it up) |

## Code Style & Conventions

- **TypeScript everywhere.** Backend tsconfig is intentionally loose (`strictNullChecks: false`, `noImplicitAny: false`); frontend has `strict: false`. Match the existing level of strictness rather than tightening it mid-task unless asked.
- **Backend layout**: feature folders under `src/` (`packages/`, `bookings/`) each containing `<feature>.controller.ts` and `<feature>.service.ts`. Entities, data-source, migrations, and seed live in `src/config/`. Entry point is `src/main.ts`.
- **NestJS idioms**: decorators (`@Controller`, `@Get`, `@Post`, injectable services), `class-validator`/`class-transformer` for DTO validation, `reflect-metadata` imported at bootstrap.
- **Frontend layout**: App Router pages in `src/app/` (including dynamic routes like `packages/[id]/`), shared API client in `src/lib/api.ts`.
- **Naming**: kebab-case filenames, camelCase variables/functions, PascalCase classes/components/types.
- **Environment**: config comes from env vars (see `.env.example`); never hardcode credentials or commit `.env`.
- No comments-heavy style; keep code self-explanatory.

## Verification

There is **no test framework configured** in either workspace. Before finishing work:

1. `cd backend && npm run build` — must compile cleanly.
2. `cd frontend && npm run build` — must build cleanly.
3. If changes affect runtime behavior, smoke-test against a running stack (`docker compose up`) using the API endpoints below.

API endpoints: `GET /api/packages`, `GET /api/packages/:id`, `GET /api/packages/:id/availability`, `POST /api/bookings`.

## Git Workflow

This directory is **not currently a git repository** (a `.gitignore` exists but no `.git`). If you initialize or clone a repo here:

- Keep `node_modules/`, `dist/`, `.next/`, `.env`, logs, and `.DS_Store` ignored (already covered by `.gitignore`).
- Use concise, imperative commit messages (Conventional Commits style preferred, e.g. `feat: add booking cancellation endpoint`).
