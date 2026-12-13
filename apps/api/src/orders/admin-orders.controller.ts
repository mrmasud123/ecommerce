import { Body, Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Patch, Query, Req, UseGuards } from '@nestjs/common';
import type { OrderStatus } from '@ecommerce/types';
import { AdminGuard } from '../auth/admin.guard.js';
import type { AuthedRequest } from '../auth/auth.guard.js';
import { OrderStatusDto, OrderUpdateDto } from './admin-order.dto.js';
import { ORDER_STATUSES, OrdersService } from './orders.service.js';

// Admin panel routes for orders.
@Controller('admin/orders')
@UseGuards(AdminGuard)
export class AdminOrdersController {
  constructor(private readonly orders: OrdersService) {}

  // GET /api/admin/orders?page=1&limit=20&q=AE-1000&status=PENDING
  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('q') q?: string,
    @Query('status') status?: string,
  ) {
    return this.orders.listAdmin({
      page,
      limit,
      q,
      status: ORDER_STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : undefined,
    });
  }

  // GET /api/admin/orders/counts  { ALL, PENDING, CONFIRMED, … }
  // (declared before :id so "counts" isn't read as an order id)
  @Get('counts')
  counts() {
    return this.orders.statusCounts();
  }

  // GET /api/admin/orders/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.orders.findAdmin(id);
  }

  // PATCH /api/admin/orders/:id/status  { status, note? }
  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: OrderStatusDto, @Req() req: AuthedRequest) {
    return this.orders.setStatus(id, dto, req.user.sub);
  }

  // PATCH /api/admin/orders/:id  (contact, address, delivery charge, payment, courier, admin note)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: OrderUpdateDto, @Req() req: AuthedRequest) {
    return this.orders.update(id, dto, req.user.sub);
  }
}
