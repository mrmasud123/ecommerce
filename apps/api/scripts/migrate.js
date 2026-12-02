// Applies the SQL files in db/migrations to the database, in filename order.
// Each file runs once: applied files are recorded in the schema_migrations table.
//
// Usage (from the repo root):  npm run db:migrate --workspace=api
// To add a change: create the next numbered file, e.g. db/migrations/002_create_products.sql
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';

const apiDir = join(import.meta.dirname, '..');
if (!process.env.DATABASE_URL && existsSync(join(apiDir, '.env'))) {
  process.loadEnvFile(join(apiDir, '.env'));
}
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to apps/api/.env');
  process.exit(1);
}

const migrationsDir = join(apiDir, 'db', 'migrations');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
} catch (error) {
  console.error(`Could not connect to the database: ${error.message}`);
  console.error('Check DATABASE_URL in apps/api/.env and that the database and user exist (see the README).');
  process.exit(1);
}

try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       TEXT PRIMARY KEY,
      applied_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const applied = new Set(
    (await client.query('SELECT name FROM schema_migrations')).rows.map((r) => r.name),
  );
  const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();
  const pending = files.filter((f) => !applied.has(f));

  if (pending.length === 0) {
    console.log('Database is up to date.');
  }

  for (const file of pending) {
    const sql = await readFile(join(migrationsDir, file), 'utf8');
    // Run each file in a transaction: if any statement fails, none of it is applied.
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`Applied ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      console.error(`Failed on ${file}: ${error.message}`);
      process.exitCode = 1;
      break;
    }
  }
} finally {
  await client.end();
}
