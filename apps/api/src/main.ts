import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { UPLOAD_DIR } from './uploads/upload-dir.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Uploaded images, e.g. GET /uploads/categories/<id>.webp (outside the /api prefix)
  app.useStaticAssets(UPLOAD_DIR, { prefix: '/uploads/', index: false, dotfiles: 'deny' });

  // Every route lives under /api, e.g. GET /api/products
  app.setGlobalPrefix('api');

  // Allow the storefront (web) and the admin panel to call this API from the browser.
  app.enableCors({
    origin: (process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:3001').split(','),
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 4000);
}
// No top-level await here: Vercel's NestJS runtime loads this file and does not support it.
void bootstrap();
