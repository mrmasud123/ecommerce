import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { AdminBannersController, BannersController } from './banners.controller.js';
import { BannersService } from './banners.service.js';

@Module({
  controllers: [BannersController, AdminBannersController],
  providers: [BannersService, AdminGuard],
})
export class BannersModule {}
