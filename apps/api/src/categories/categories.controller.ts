import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import type { AuthedRequest } from '../auth/auth.guard.js';
import { CategoriesService } from './categories.service.js';
import { CategoryInputDto } from './category-input.dto.js';

// GET /api/categories — active categories, parents each followed by their sub-categories.
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get()
  findAll() {
    return this.categories.listPublic();
  }
}

// Admin panel: every category, hidden ones too, with product and sub-category counts.
@Controller('admin/categories')
@UseGuards(AdminGuard)
export class AdminCategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  // GET /api/admin/categories
  @Get()
  findAll() {
    return this.categories.listAdmin();
  }

  // GET /api/admin/categories/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categories.findAdmin(id);
  }

  // POST /api/admin/categories
  @Post()
  create(@Body() dto: CategoryInputDto, @Req() req: AuthedRequest) {
    return this.categories.create(dto, req.user.sub);
  }

  // PATCH /api/admin/categories/:id
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: CategoryInputDto, @Req() req: AuthedRequest) {
    return this.categories.update(id, dto, req.user.sub);
  }

  // DELETE /api/admin/categories/:id  (only when it has no products and no sub-categories)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.categories.remove(id, req.user.sub);
  }
}
