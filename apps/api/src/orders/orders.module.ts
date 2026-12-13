import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { AdminOrdersController } from './admin-orders.controller.js';
import { MyOrdersController } from './my-orders.controller.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';

// JwtService comes from AuthModule (registered as global), so no import is needed here.
@Module({
  controllers: [OrdersController, MyOrdersController, AdminOrdersController],
  providers: [OrdersService, AdminGuard, AuthGuard],
})
export class OrdersModule {}
