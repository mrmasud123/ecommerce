import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import type { ProductInput, ProductStatus } from '@ecommerce/types';

// Field-by-field checks for the product form. How options and variants fit together
// is checked in product-input.ts.

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
// Empty optional fields from a form arrive as "": treat them as not given.
const emptyToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || undefined : value;

export const PRODUCT_STATUSES: ProductStatus[] = ['DRAFT', 'PENDING', 'ACTIVE', 'REJECTED', 'ARCHIVED'];
const MONEY = { maxDecimalPlaces: 2 } as const;

class ImageDto {
  @Transform(trim)
  @IsUrl({ require_protocol: true, require_tld: false }, { message: 'Each image must be a full link, starting with http:// or https://' })
  url: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(200)
  alt?: string;
}

class SpecificationDto {
  @IsString()
  @MaxLength(100)
  label: string;

  @IsString()
  @MaxLength(500)
  value: string;
}

class OptionValueDto {
  @IsString()
  @MaxLength(60)
  value: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'A swatch colour must look like #E53935' })
  swatch?: string;
}

class OptionDto {
  @IsString()
  @MaxLength(40)
  name: string;

  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => OptionValueDto)
  values: OptionValueDto[];
}

class VariantDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9._-]+$/, { message: 'SKU can use letters, numbers, dots, dashes and underscores' })
  sku?: string;

  @IsArray()
  @IsString({ each: true })
  optionValues: string[];

  @Type(() => Number)
  @IsNumber(MONEY, { message: 'Price must be a number with at most 2 decimals' })
  @IsPositive({ message: 'Price must be more than 0' })
  @Max(99_999_999)
  price: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber(MONEY, { message: 'Old price must be a number with at most 2 decimals' })
  @IsPositive({ message: 'Old price must be more than 0' })
  @Max(99_999_999)
  oldPrice?: number;

  @Type(() => Number)
  @IsInt({ message: 'Stock must be a whole number' })
  @Min(0, { message: 'Stock cannot be negative' })
  @Max(1_000_000)
  stock: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class ProductInputDto implements ProductInput {
  @IsString()
  @MinLength(1, { message: 'Choose a vendor' })
  vendorId: string;

  @IsString()
  @MinLength(1, { message: 'Choose a category' })
  categoryId: string;

  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(200)
  name: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(300)
  shortDescription?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(10_000)
  description?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10, { message: 'Add at most 10 highlights' })
  @IsString({ each: true })
  @MaxLength(200, { each: true, message: 'Each highlight must be at most 200 characters' })
  highlights?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20, { message: 'Add at most 20 tags' })
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  tags?: string[];

  @IsIn(PRODUCT_STATUSES, { message: 'Choose a status' })
  status: ProductStatus;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(500)
  rejectionReason?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Weight must be a whole number of grams' })
  @Min(0)
  @Max(1_000_000)
  weightGrams?: number;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(70)
  metaTitle?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(170)
  metaDescription?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12, { message: 'Add at most 12 images' })
  @ValidateNested({ each: true })
  @Type(() => ImageDto)
  images?: ImageDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => SpecificationDto)
  specifications?: SpecificationDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3, { message: 'Use at most 3 options (e.g. Color, Size, Material)' })
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  options?: OptionDto[];

  @IsArray()
  @ArrayMinSize(1, { message: 'Add at least one variant' })
  @ArrayMaxSize(100, { message: 'Use at most 100 variants' })
  @ValidateNested({ each: true })
  @Type(() => VariantDto)
  variants: VariantDto[];
}

export class ProductStatusDto {
  @IsIn(PRODUCT_STATUSES, { message: 'Choose a status' })
  status: ProductStatus;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(500)
  rejectionReason?: string;
}
