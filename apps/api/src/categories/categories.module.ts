import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard.js';
import { AdminCategoriesController, CategoriesController } from './categories.controller.js';
import { CategoriesService } from './categories.service.js';

@Module({
  controllers: [CategoriesController, AdminCategoriesController],
  providers: [CategoriesService, AdminGuard],
})
export class CategoriesModule {}
