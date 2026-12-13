import { Transform, Type } from 'class-transformer';
import { IsEmail, IsIn, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import type { OrderStatus, OrderStatusInput, OrderUpdateInput, PaymentStatus } from '@ecommerce/types';
import { ORDER_STATUSES } from './orders.service.js';

const PAYMENT_STATUSES: PaymentStatus[] = ['UNPAID', 'PAID', 'PARTIALLY_REFUNDED', 'REFUNDED', 'FAILED'];

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
// Empty optional fields from the form arrive as "": treat them as "clear it"
const emptyToNull = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || null : value);
const phone = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.replace(/[\s-]/g, '') : value);
const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;
const PHONE_MESSAGE = 'Enter a valid mobile number, e.g. 01712345678';

// PATCH /api/admin/orders/:id/status
export class OrderStatusDto implements OrderStatusInput {
  @IsIn(ORDER_STATUSES, { message: `Status must be one of: ${ORDER_STATUSES.join(', ')}` })
  status: OrderStatus;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(500)
  note?: string;
}

// PATCH /api/admin/orders/:id
export class OrderUpdateDto implements OrderUpdateInput {
  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Customer name must be at least 2 characters' })
  @MaxLength(100)
  customerName: string;

  @Transform(phone)
  @Matches(BD_PHONE, { message: PHONE_MESSAGE })
  customerPhone: string;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(150)
  customerEmail?: string | null;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Receiver name must be at least 2 characters' })
  @MaxLength(100)
  shippingName: string;

  @Transform(phone)
  @Matches(BD_PHONE, { message: PHONE_MESSAGE })
  shippingPhone: string;

  @Transform(trim)
  @IsString()
  @MinLength(5, { message: 'Enter the full address (house, road, area)' })
  @MaxLength(300)
  address: string;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Enter the area / thana' })
  @MaxLength(100)
  area: string;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Enter the district' })
  @MaxLength(50)
  district: string;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(50)
  division?: string | null;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Delivery charge must be a number' })
  @Min(0, { message: 'Delivery charge cannot be negative' })
  @Max(100000)
  shippingTotal: number;

  @IsIn(PAYMENT_STATUSES, { message: `Payment status must be one of: ${PAYMENT_STATUSES.join(', ')}` })
  paymentStatus: PaymentStatus;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(50)
  courier?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(100)
  trackingNumber?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(1000)
  adminNote?: string | null;
}
