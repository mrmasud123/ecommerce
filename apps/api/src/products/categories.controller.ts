import { Controller, Get } from '@nestjs/common';
import { CATEGORIES } from './categories.js';

@Controller('categories')
export class CategoriesController {
  // GET /api/categories
  @Get()
  findAll() {
    return CATEGORIES;
  }
}
