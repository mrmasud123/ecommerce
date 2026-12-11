// Prisma CLI config. Prisma does not read .env on its own, so dotenv loads it here.
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    // `npx prisma db seed` runs this (build first: npm run build)
    seed: 'node dist/scripts/seed.js',
  },
  datasource: {
    url: process.env['SUPABASE_DB_URL'],
  },
});
