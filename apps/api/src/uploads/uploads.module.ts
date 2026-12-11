import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { UploadsController } from './uploads.controller.js';

@Module({
  controllers: [UploadsController],
  providers: [AdminGuard],
})
export class UploadsModule {}
