import type { INestApplicationContext } from '@nestjs/common';

// One unit of seed data, like a Laravel seeder class. `run` must be safe to repeat:
// seeders run on every deploy, so they check what exists before inserting.
export interface Seeder {
  name: string;
  // Optional seeders (like demo data) run only when named: npm run db:seed --workspace=api -- demo
  optional?: boolean;
  run(app: INestApplicationContext): Promise<void>;
}
