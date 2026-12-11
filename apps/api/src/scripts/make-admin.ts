// Gives an existing account admin access to the admin panel.
//
// Usage (from the repo root):
//   npm run make-admin --workspace=api -- someone@example.com
//
// The account must exist first: sign up on the website (http://localhost:3000/signup),
// then run this with the same email. Uses DATABASE_URL from apps/api/.env.
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { UsersService } from '../users/users.service.js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error('Usage: npm run make-admin --workspace=api -- someone@example.com');
  process.exit(1);
}

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
try {
  const user = await app.get(UsersService).setRole(email, 'ADMIN');
  if (!user) {
    console.error(`No account with the email ${email}. Sign up on the website first.`);
    process.exitCode = 1;
  } else {
    console.log(`${user.name} <${user.email}> is now an ADMIN and can log in to the admin panel.`);
  }
} finally {
  await app.close();
  // Exit even if a database connection is still holding the process open.
  process.exit();
}
