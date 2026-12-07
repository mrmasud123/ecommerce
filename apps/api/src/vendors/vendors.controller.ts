import { Controller, Get, UseGuards } from '@nestjs/common';
import type { VendorSummary } from '@ecommerce/types';
import { AdminGuard } from '../auth/admin.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('vendors')
@UseGuards(AdminGuard)
export class VendorsController {
  constructor(private readonly prisma: PrismaService) {}

  // GET /api/vendors  (admin only)
  @Get()
  findAll(): Promise<VendorSummary[]> {
    return this.prisma.vendor.findMany({
      select: { id: true, shopName: true, slug: true, status: true },
      orderBy: { shopName: 'asc' },
    });
  }
}
