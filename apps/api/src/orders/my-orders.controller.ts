import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, type AuthedRequest } from '../auth/auth.guard.js';
import { OrdersService } from './orders.service.js';

// The logged-in customer's own orders, for "My orders" on the store.
@Controller('my/orders')
@UseGuards(AuthGuard)
export class MyOrdersController {
  constructor(private readonly orders: OrdersService) {}

  // GET /api/my/orders
  @Get()
  findAll(@Req() req: AuthedRequest) {
    return this.orders.listMine(req.user.sub);
  }
}
