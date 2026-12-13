import { adminSeeder } from './admin.seeder.js';
import { bannersSeeder } from './banners.seeder.js';
import { demoSeeder } from './demo.seeder.js';
import type { Seeder } from './seeder.js';
import { storeSeeder } from './store.seeder.js';

// Every seeder, in the order they run (like Laravel's DatabaseSeeder).
// Add new ones here. Ones marked `optional` (demo) only run when named.
export const seeders: Seeder[] = [adminSeeder, storeSeeder, demoSeeder, bannersSeeder];
