import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { VendorSummary } from '@ecommerce/types';
import { AdminGuard } from '../auth/admin.guard.js';
import type { AuthedRequest } from '../auth/auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DEFAULT_STORE_NAME, ensureHouseVendor } from './house-vendor.js';

class HouseVendorDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2, { message: 'Store name must be at least 2 characters' })
  @MaxLength(100)
  shopName?: string;
}

const summary = { id: true, shopName: true, slug: true, status: true } as const;

@Controller('vendors')
@UseGuards(AdminGuard)
export class VendorsController {
  constructor(private readonly prisma: PrismaService) {}

  // GET /api/vendors  (admin only)
  @Get()
  findAll(): Promise<VendorSummary[]> {
    return this.prisma.vendor.findMany({ select: summary, orderBy: { shopName: 'asc' } });
  }

  // POST /api/vendors/house  (admin only)
  // Creates the store's own shop, owned by the admin who calls it. Returns it if it exists.
  @Post('house')
  async createHouse(@Body() dto: HouseVendorDto, @Req() req: AuthedRequest): Promise<VendorSummary> {
    const { vendor } = await ensureHouseVendor(this.prisma, req.user.sub, dto.shopName ?? DEFAULT_STORE_NAME);
    return { id: vendor.id, shopName: vendor.shopName, slug: vendor.slug, status: vendor.status };
  }
}
