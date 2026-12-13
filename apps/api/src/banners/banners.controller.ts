import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { BannerPlacement } from '@ecommerce/types';
import { AdminGuard } from '../auth/admin.guard.js';
import type { AuthedRequest } from '../auth/auth.guard.js';
import { BannerInputDto, PLACEMENTS } from './banner-input.dto.js';
import { BannersService } from './banners.service.js';

// "hero_slider" or "HERO_SLIDER" → HERO_SLIDER; anything else is refused.
function placementParam(value: string | undefined, required: boolean): BannerPlacement | undefined {
  if (!value) {
    if (required) throw new BadRequestException(`placement is required: one of ${PLACEMENTS.join(', ')}`);
    return undefined;
  }
  const placement = value.toUpperCase() as BannerPlacement;
  if (!PLACEMENTS.includes(placement)) throw new BadRequestException(`placement must be one of: ${PLACEMENTS.join(', ')}`);
  return placement;
}

// GET /api/banners?placement=HERO_SLIDER — banners the store shows now, in order.
@Controller('banners')
export class BannersController {
  constructor(private readonly banners: BannersService) {}

  @Get()
  findAll(@Query('placement') placement?: string) {
    return this.banners.listPublic(placementParam(placement, true)!);
  }
}

// Admin panel: every banner, hidden and scheduled ones too.
@Controller('admin/banners')
@UseGuards(AdminGuard)
export class AdminBannersController {
  constructor(private readonly banners: BannersService) {}

  // GET /api/admin/banners?placement=HERO_SLIDER (placement optional)
  @Get()
  findAll(@Query('placement') placement?: string) {
    return this.banners.listAdmin(placementParam(placement, false));
  }

  // GET /api/admin/banners/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.banners.findAdmin(id);
  }

  // POST /api/admin/banners
  @Post()
  create(@Body() dto: BannerInputDto, @Req() req: AuthedRequest) {
    return this.banners.create(dto, req.user.sub);
  }

  // PATCH /api/admin/banners/:id
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: BannerInputDto, @Req() req: AuthedRequest) {
    return this.banners.update(id, dto, req.user.sub);
  }

  // DELETE /api/admin/banners/:id
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.banners.remove(id, req.user.sub);
  }
}
