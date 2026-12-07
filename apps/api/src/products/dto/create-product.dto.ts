import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import type { ProductStatus } from '@ecommerce/types';
import { CATEGORY_SLUGS } from '../categories.js';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
// Empty optional fields from a form arrive as "": treat them as not given.
const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

export const PRODUCT_STATUSES: ProductStatus[] = ['DRAFT', 'PENDING', 'ACTIVE', 'ARCHIVED'];

export class CreateProductDto {
  @IsString()
  @MinLength(1, { message: 'Choose a vendor' })
  vendorId: string;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(200)
  name: string;

  @IsIn(CATEGORY_SLUGS, { message: 'Choose a category' })
  category: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10, { message: 'Add at most 10 highlights' })
  @IsString({ each: true })
  @MaxLength(200, { each: true, message: 'Each highlight must be at most 200 characters' })
  highlights?: string[];

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUrl({ require_protocol: true }, { message: 'Image URL must be a full link, starting with https://' })
  imageUrl?: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a number with at most 2 decimals' })
  @IsPositive({ message: 'Price must be more than 0' })
  @Max(99_999_999)
  price: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Old price must be a number with at most 2 decimals' })
  @IsPositive({ message: 'Old price must be more than 0' })
  @Max(99_999_999)
  oldPrice?: number;

  @Type(() => Number)
  @IsInt({ message: 'Stock must be a whole number' })
  @Min(0, { message: 'Stock cannot be negative' })
  stock: number;

  @IsIn(PRODUCT_STATUSES, { message: 'Choose a status' })
  status: ProductStatus;
}
