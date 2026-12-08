import { resolve } from 'node:path';

// Where uploaded files are saved on disk, and served from at /uploads/… (see main.ts).
// Relative paths are resolved from where the API is started (apps/api in development).
export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR ?? 'uploads');
