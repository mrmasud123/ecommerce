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
import type { CustomerStatus } from '@ecommerce/types';
import { AdminGuard } from '../auth/admin.guard.js';
import type { AuthedRequest } from '../auth/auth.guard.js';
import { CUSTOMER_STATUSES, CustomerInputDto, CustomerStatusDto } from './customer-input.dto.js';
import { CustomersService } from './customers.service.js';

// Admin panel routes for customer accounts.
@Controller('admin/customers')
@UseGuards(AdminGuard)
export class AdminCustomersController {
  constructor(private readonly customers: CustomersService) {}

  // GET /api/admin/customers?page=1&limit=20&q=&status=BLOCKED&sort=orderCount&order=desc
  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('q') q?: string,
    @Query('status') status?: string,
    @Query('sort') sort?: string,
    @Query('order') order?: string,
  ) {
    return this.customers.listAdmin({
      page,
      limit,
      q,
      status: CUSTOMER_STATUSES.includes(status as CustomerStatus) ? (status as CustomerStatus) : undefined,
      sort,
      order,
    });
  }

  // GET /api/admin/customers/counts  { ALL, ACTIVE, BLOCKED }
  // (declared before :id so "counts" isn't read as a customer id)
  @Get('counts')
  counts() {
    return this.customers.statusCounts();
  }

  // GET /api/admin/customers/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.customers.findAdmin(id);
  }

  // POST /api/admin/customers
  @Post()
  create(@Body() dto: CustomerInputDto, @Req() req: AuthedRequest) {
    return this.customers.create(dto, req.user.sub);
  }

  // PATCH /api/admin/customers/:id  (the whole form)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: CustomerInputDto, @Req() req: AuthedRequest) {
    return this.customers.update(id, dto, req.user.sub);
  }

  // PATCH /api/admin/customers/:id/status  (block / unblock)
  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: CustomerStatusDto, @Req() req: AuthedRequest) {
    return this.customers.setStatus(id, dto, req.user.sub);
  }

  // DELETE /api/admin/customers/:id  (only customers who never ordered)
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.customers.remove(id, req.user.sub);
  }
}
