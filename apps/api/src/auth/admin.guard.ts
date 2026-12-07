import { ForbiddenException, Injectable, type ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthGuard, type AuthedRequest } from './auth.guard.js';

// Like AuthGuard, but the account must also be an ADMIN.
// The role is read from the database, not the token, so a demoted admin loses access at once.
// Usage: @UseGuards(AdminGuard) on a controller or route.
@Injectable()
export class AdminGuard extends AuthGuard {
  constructor(
    jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {
    super(jwt);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    await super.canActivate(context); // throws 401 if the token is missing or invalid
    const { user } = context.switchToHttp().getRequest<AuthedRequest>();
    const account = await this.prisma.user.findUnique({ where: { id: user.sub }, select: { role: true } });
    if (account?.role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }
    return true;
  }
}
