// Fills a database with the data the app needs to start, like Laravel's `db:seed`.
//
// Usage (from the repo root):
//   npm run db:seed --workspace=api            # run every seeder
//   npm run db:seed --workspace=api -- admin   # run only the named seeders
//   npm run db:seed --workspace=api -- demo    # add the demo catalogue (never runs on its own)
//
// Seeders are listed in src/database/seeders/index.ts. Uses SUPABASE_DB_URL from apps/api/.env.
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { seeders } from '../database/seeders/index.js';

const only = process.argv.slice(2);
const unknown = only.filter((name) => !seeders.some((s) => s.name === name));
if (unknown.length) {
  console.error(`Unknown seeder(s): ${unknown.join(', ')}. Available: ${seeders.map((s) => s.name).join(', ')}`);
  process.exit(1);
}

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
try {
  for (const seeder of seeders) {
    if (only.length ? !only.includes(seeder.name) : seeder.optional) continue;
    console.log(`Seeding ${seeder.name}...`);
    await seeder.run(app);
  }
  console.log('Done.');
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await app.close();
  // Exit even if a database connection is still holding the process open.
  process.exit();
}
