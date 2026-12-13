import { Injectable } from '@nestjs/common';
import type { PublicUser } from '@ecommerce/types';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(data: { name: string; email: string; passwordHash: string }) {
    return this.prisma.user.create({ data });
  }

  // Shown as "Last login" in the admin panel
  recordLogin(id: string) {
    return this.prisma.user.update({ where: { id }, data: { lastLoginAt: new Date() } });
  }

  // Change a user's role (e.g. make someone an ADMIN). Returns null if no user has that email.
  async setRole(email: string, role: User['role']) {
    const user = await this.findByEmail(email);
    if (!user) return null;
    return this.prisma.user.update({ where: { id: user.id }, data: { role } });
  }

  // Strip private fields (password hash) before sending a user to a client.
  toPublic(user: User): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
