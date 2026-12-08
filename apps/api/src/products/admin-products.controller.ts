import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { ProductStatus } from '@ecommerce/types';
import { AdminGuard } from '../auth/admin.guard.js';
import type { AuthedRequest } from '../auth/auth.guard.js';
import { PRODUCT_STATUSES, ProductInputDto, ProductStatusDto } from './dto/product-input.dto.js';
import { ProductsService } from './products.service.js';

// Admin panel routes: every product in every status.
@Controller('admin/products')
@UseGuards(AdminGuard)
export class AdminProductsController {
  constructor(private readonly products: ProductsService) {}

  // GET /api/admin/products?page=1&limit=20&q=&status=PENDING&categoryId=&vendorId=&sort=price&order=asc
  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('q') q?: string,
    @Query('status') status?: string,
    @Query('categoryId') categoryId?: string,
    @Query('vendorId') vendorId?: string,
    @Query('sort') sort?: string,
    @Query('order') order?: string,
  ) {
    return this.products.listAdmin({
      page,
      limit,
      q,
      status: PRODUCT_STATUSES.includes(status as ProductStatus) ? (status as ProductStatus) : undefined,
      categoryId: categoryId || undefined,
      vendorId: vendorId || undefined,
      sort,
      order,
    });
  }

  // GET /api/admin/products/counts  { ALL, DRAFT, PENDING, ACTIVE, REJECTED, ARCHIVED }
  // (declared before :id so "counts" isn't read as a product id)
  @Get('counts')
  counts() {
    return this.products.statusCounts();
  }

  // GET /api/admin/products/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.products.findAdmin(id);
  }

  // POST /api/admin/products
  @Post()
  create(@Body() dto: ProductInputDto, @Req() req: AuthedRequest) {
    return this.products.create(dto, req.user.sub);
  }

  // PATCH /api/admin/products/:id  (the whole form)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: ProductInputDto, @Req() req: AuthedRequest) {
    return this.products.update(id, dto, req.user.sub);
  }

  // PATCH /api/admin/products/:id/status  (approve, reject, archive…)
  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: ProductStatusDto, @Req() req: AuthedRequest) {
    return this.products.setStatus(id, dto, req.user.sub);
  }

  // DELETE /api/admin/products/:id  (only products that were never ordered)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.products.remove(id, req.user.sub);
  }
}
