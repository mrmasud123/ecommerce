import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { VendorsController } from './vendors.controller.js';

@Module({
  controllers: [VendorsController],
  providers: [AdminGuard],
})
export class VendorsModule {}
