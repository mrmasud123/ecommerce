import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

// One shared database connection for the whole API. Inject it anywhere: constructor(private prisma: PrismaService)
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: ConfigService) {
    super({
      adapter: new PrismaPg({ connectionString: config.getOrThrow<string>('SUPABASE_DB_URL') }),
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
