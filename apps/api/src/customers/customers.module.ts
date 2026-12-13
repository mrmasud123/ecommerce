import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { AdminCustomersController } from './admin-customers.controller.js';
import { CustomersService } from './customers.service.js';

@Module({
  controllers: [AdminCustomersController],
  providers: [CustomersService, AdminGuard],
})
export class CustomersModule {}
