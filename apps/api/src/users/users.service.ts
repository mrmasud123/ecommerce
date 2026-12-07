import { ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PublicUser } from '@ecommerce/types';
import { DatabaseService } from '../database/database.service.js';
import type { User, UserRow } from './user.types.js';

const USER_COLUMNS = 'id, name, email, password_hash, role, created_at, updated_at';

// PostgreSQL error code for "duplicate value in a UNIQUE column"
const UNIQUE_VIOLATION = '23505';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.db.queryOne<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE email = $1`,
      [email],
    );
    return row ? toUser(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.db.queryOne<UserRow>(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [id],
    );
    return row ? toUser(row) : null;
  }

  async create(data: { name: string; email: string; passwordHash: string }): Promise<User> {
    try {
      const row = await this.db.queryOne<UserRow>(
        `INSERT INTO users (id, name, email, password_hash, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
         RETURNING ${USER_COLUMNS}`,
        [randomUUID(), data.name, data.email, data.passwordHash],
      );
      return toUser(row!);
    } catch (error) {
      // Two signups with the same email at the same moment: the UNIQUE constraint catches the second.
      if ((error as { code?: string }).code === UNIQUE_VIOLATION) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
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

// snake_case database row → camelCase object
function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
