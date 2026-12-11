import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RegisterDto } from '../../auth/dto/register.dto.js';
import { hashPassword } from '../../auth/password.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UsersService } from '../../users/users.service.js';
import { ask, askHidden } from '../prompt.js';
import type { Seeder } from './seeder.js';

// Creates the first admin account, so the admin panel can be used on a fresh database.
// Nothing is hard-coded: the details come from ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD,
// or are asked for in the terminal when those aren't set.
//
// Safe to run on every deploy:
// - ADMIN_EMAIL not set and an admin already exists → does nothing.
// - The email already has an account → makes it an ADMIN, keeps its password.
// - Otherwise → creates the account as an ADMIN.
export const adminSeeder: Seeder = {
  name: 'admin',

  async run(app) {
    const prisma = app.get(PrismaService);
    const users = app.get(UsersService);
    const env = process.env;

    if (!env['ADMIN_EMAIL']) {
      const admins = await prisma.user.count({ where: { role: 'ADMIN' } });
      if (admins > 0) {
        console.log(`  ${admins} admin account(s) already exist, nothing to do.`);
        return;
      }
    }

    const interactive = process.stdin.isTTY === true;
    const email = (env['ADMIN_EMAIL'] || (interactive ? await ask('  Admin email: ') : '')).trim().toLowerCase();
    if (!email) throw new MissingDetails();

    const existing = await users.findByEmail(email);
    if (existing) {
      if (existing.role === 'ADMIN') {
        console.log(`  ${email} is already an admin, nothing to do.`);
      } else {
        await users.setRole(email, 'ADMIN');
        console.log(`  ${email} already had an account; it is now an ADMIN (password unchanged).`);
      }
      return;
    }

    const name = env['ADMIN_NAME'] || (interactive ? await ask('  Admin name: ') : '');
    let password = env['ADMIN_PASSWORD'] ?? '';
    if (!password && interactive) {
      password = await askHidden('  Admin password (min 8 characters): ');
      if ((await askHidden('  Repeat password: ')) !== password) {
        throw new Error('The passwords do not match.');
      }
    }
    if (!name || !password) throw new MissingDetails();

    // Same rules as signing up on the website.
    const dto = plainToInstance(RegisterDto, { name, email, password });
    const errors = await validate(dto);
    if (errors.length) {
      const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
      throw new Error(messages.join('\n'));
    }

    await prisma.user.create({
      data: { name: dto.name, email: dto.email, passwordHash: await hashPassword(dto.password), role: 'ADMIN' },
    });
    console.log(`  Created admin ${dto.name} <${dto.email}>. Log in to the admin panel with this email.`);
  },
};

class MissingDetails extends Error {
  constructor() {
    super(
      'No admin details. Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in the environment, ' +
        'or run the seeder in a terminal to be asked for them.',
    );
  }
}
