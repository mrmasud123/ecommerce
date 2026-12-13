import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { BannersModule } from './banners/banners.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';
import { TestController } from './test/test.controller.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { UsersController } from './users/nest.controller.js';
import { UsersModule } from './users/users.module.js';
import { VendorsModule } from './vendors/vendors.module.js';

@Module({
  imports: [
    // Loads apps/api/.env into process.env and makes ConfigService available everywhere.
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    OrdersModule,
    AuthModule,
    BannersModule,
    CategoriesModule,
    CustomersModule,
    ProductsModule,
    UploadsModule,
    UsersModule,
    VendorsModule,
  ],
  controllers: [AppController, TestController, UsersController],
  providers: [
    AppService,
    // Validate every request body against its DTO class; drop unknown fields.
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    },
  ],
})
export class AppModule { }
