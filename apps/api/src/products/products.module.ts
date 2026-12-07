import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { CategoriesController } from './categories.controller.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';

@Module({
  controllers: [ProductsController, CategoriesController],
  providers: [ProductsService, AdminGuard],
})
export class ProductsModule {}
