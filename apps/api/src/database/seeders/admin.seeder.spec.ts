import type { INestApplicationContext } from '@nestjs/common';
import { verifyPassword } from '../../auth/password.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UsersService } from '../../users/users.service.js';
import { adminSeeder } from './admin.seeder.js';

function setup({ admins = 0, existing = null as null | { role: string } } = {}) {
  const prisma = { user: { count: vi.fn().mockResolvedValue(admins), create: vi.fn() } };
  const users = { findByEmail: vi.fn().mockResolvedValue(existing), setRole: vi.fn() };
  const app = {
    get: (token: unknown) => (token === PrismaService ? prisma : token === UsersService ? users : null),
  } as unknown as INestApplicationContext;
  return { app, prisma, users };
}

describe('adminSeeder', () => {
  const saved = { ...process.env };
  const tty = process.stdin.isTTY;

  beforeEach(() => {
    delete process.env['ADMIN_NAME'];
    delete process.env['ADMIN_EMAIL'];
    delete process.env['ADMIN_PASSWORD'];
    process.stdin.isTTY = false as true;
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = { ...saved };
    process.stdin.isTTY = tty;
    vi.restoreAllMocks();
  });

  it('does nothing when no email is given and an admin already exists', async () => {
    const { app, prisma, users } = setup({ admins: 1 });
    await adminSeeder.run(app);
    expect(users.findByEmail).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('fails clearly when there is no admin and no details to create one', async () => {
    const { app } = setup();
    await expect(adminSeeder.run(app)).rejects.toThrow(/ADMIN_EMAIL/);
  });

  it('creates an ADMIN with a hashed password from the environment', async () => {
    Object.assign(process.env, { ADMIN_NAME: 'Owner', ADMIN_EMAIL: ' Owner@Shop.COM', ADMIN_PASSWORD: 'secret-pass' });
    const { app, prisma } = setup();
    await adminSeeder.run(app);

    const data = prisma.user.create.mock.calls[0][0].data;
    expect(data).toMatchObject({ name: 'Owner', email: 'owner@shop.com', role: 'ADMIN' });
    expect(data.passwordHash).not.toContain('secret-pass');
    expect(await verifyPassword('secret-pass', data.passwordHash)).toBe(true);
  });

  it('promotes an existing account without changing its password', async () => {
    Object.assign(process.env, { ADMIN_EMAIL: 'user@shop.com', ADMIN_PASSWORD: 'ignored-pass' });
    const { app, prisma, users } = setup({ existing: { role: 'CUSTOMER' } });
    await adminSeeder.run(app);
    expect(users.setRole).toHaveBeenCalledWith('user@shop.com', 'ADMIN');
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('applies the sign-up password rules', async () => {
    Object.assign(process.env, { ADMIN_NAME: 'Owner', ADMIN_EMAIL: 'owner@shop.com', ADMIN_PASSWORD: 'short' });
    const { app, prisma } = setup();
    await expect(adminSeeder.run(app)).rejects.toThrow(/at least 8 characters/);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});
