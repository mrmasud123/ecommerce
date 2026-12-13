import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ProductsService, type PublicListQuery } from './products.service.js';

const SORTS = ['newest', 'price-asc', 'price-desc', 'rating', 'best-selling', 'popular'];
const yes = (v?: string) => v === 'true' || v === '1';

// Storefront routes: only ACTIVE products.
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  // GET /api/products?page=1&limit=12&q=kettle&category=home-kitchen&sort=price-asc&featured=1&onSale=1
  // sort: newest (default), price-asc, price-desc, rating, best-selling, popular (most viewed)
  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(12), ParseIntPipe) limit: number,
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('sort') sort?: string,
    @Query('featured') featured?: string,
    @Query('onSale') onSale?: string,
  ) {
    return this.products.listPublic({
      page,
      limit,
      q: q?.trim() || undefined,
      category: category || undefined,
      featured: yes(featured),
      onSale: yes(onSale),
      sort: SORTS.includes(sort ?? '') ? (sort as PublicListQuery['sort']) : undefined,
    });
  }

  // GET /api/products/:slug
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.products.findPublic(slug);
  }
}
