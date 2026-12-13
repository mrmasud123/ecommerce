import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import type { PlaceOrderInput } from '@ecommerce/types';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
// Empty optional fields from the form arrive as "": treat them as not given.
const emptyToUndefined = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || undefined : value);

export class OrderItemDto {
  @IsString()
  slug: string;

  @Type(() => Number)
  @IsInt({ message: 'Quantity must be a whole number' })
  @Min(1)
  @Max(100)
  qty: number;
}

export class PlaceOrderDto implements PlaceOrderInput {
  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Please enter your full name' })
  @MaxLength(100)
  name: string;

  // 01712345678, +8801712345678 or 8801712345678 (spaces and dashes are removed first)
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/[\s-]/g, '') : value))
  @Matches(/^(?:\+?88)?01[3-9]\d{8}$/, { message: 'Enter a valid mobile number, e.g. 01712345678' })
  phone: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(150)
  email?: string;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Select your division' })
  @MaxLength(50)
  division: string;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Select your district' })
  @MaxLength(50)
  district: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  area?: string;

  @Transform(trim)
  @IsString()
  @MinLength(5, { message: 'Enter your full address (house, road, area)' })
  @MaxLength(300)
  address: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(500)
  note?: string;

  @IsIn(['CASH_ON_DELIVERY'], { message: 'Only Cash on Delivery is available right now' })
  paymentMethod: 'CASH_ON_DELIVERY';

  @IsArray()
  @ArrayMinSize(1, { message: 'Your cart is empty' })
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
