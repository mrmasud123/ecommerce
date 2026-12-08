import { adminSeeder } from './admin.seeder.js';
import type { Seeder } from './seeder.js';
import { storeSeeder } from './store.seeder.js';

// Every seeder, in the order they run (like Laravel's DatabaseSeeder).
// Add new ones here, e.g. categories or demo products.
export const seeders: Seeder[] = [adminSeeder, storeSeeder];
