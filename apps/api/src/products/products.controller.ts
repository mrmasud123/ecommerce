import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ProductsService, type PublicListQuery } from './products.service.js';

const SORTS = ['newest', 'price-asc', 'price-desc', 'rating', 'best-selling'];

// Storefront routes: only ACTIVE products.
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  // GET /api/products?page=1&limit=12&q=kettle&category=home-kitchen&sort=price-asc
  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(12), ParseIntPipe) limit: number,
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('sort') sort?: string,
  ) {
    return this.products.listPublic({
      page,
      limit,
      q: q?.trim() || undefined,
      category: category || undefined,
      sort: SORTS.includes(sort ?? '') ? (sort as PublicListQuery['sort']) : undefined,
    });
  }

  // GET /api/products/:slug
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.products.findPublic(slug);
  }
}
