export const env = {
  db: {
    url: process.env.DB_URL || 'postgres://postgres:postgres@localhost:5432/travel_booking',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    cacheTtlSeconds: parseInt(process.env.REDIS_CACHE_TTL_SECONDS || '900', 10),
  },
  app: {
    port: parseInt(process.env.PORT || '3001', 10),
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
} as const;