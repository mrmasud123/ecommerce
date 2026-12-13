import { Body, Controller, Post, Req } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { JwtPayload } from '../auth/auth.service.js';
import { OrdersService } from './orders.service.js';
import { PlaceOrderDto } from './place-order.dto.js';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly jwt: JwtService,
  ) {}

  // POST /api/orders — place an order from the checkout.
  // Login is optional: with "Authorization: Bearer <token>" the order is saved to that
  // customer's account; without it (or with an expired token) it is a guest order.
  @Post()
  async place(@Body() dto: PlaceOrderDto, @Req() req: Request) {
    const userId = await this.loggedInUserId(req);
    return this.orders.place(dto, userId, req.ip);
  }

  private async loggedInUserId(req: Request): Promise<string | null> {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) return null;
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(token);
      return payload.sub;
    } catch {
      return null; // expired or invalid: place the order as a guest
    }
  }
}
