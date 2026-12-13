import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AuthResponse } from '@ecommerce/types';
import type { User } from '../generated/prisma/client.js';
import { UsersService } from '../users/users.service.js';
import { hashPassword, verifyPassword } from './password.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

export type JwtPayload = { sub: string; role: User['role'] };

// Used when the email is unknown, so a failed login takes the same time either way
// and doesn't reveal which emails have accounts. Computed once, on first use
// (not with top-level await, which Vercel's runtime does not support).
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword('dummy-password-for-timing'));

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    if (await this.users.findByEmail(dto.email)) {
      throw new ConflictException('An account with this email already exists');
    }
    const user = await this.users.create({
      name: dto.name,
      email: dto.email,
      passwordHash: await hashPassword(dto.password),
    });
    return this.issueToken(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.users.findByEmail(dto.email);
    const valid = await verifyPassword(dto.password, user?.passwordHash ?? (await getDummyHash()));
    if (!user || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    // Checked after the password, so a wrong guess doesn't reveal that the account is blocked
    if (user.status === 'BLOCKED') {
      throw new ForbiddenException('This account is blocked. Please contact support.');
    }
    await this.users.recordLogin(user.id);
    return this.issueToken(user);
  }

  private async issueToken(user: User): Promise<AuthResponse> {
    const payload: JwtPayload = { sub: user.id, role: user.role };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: this.users.toPublic(user),
    };
  }
}
