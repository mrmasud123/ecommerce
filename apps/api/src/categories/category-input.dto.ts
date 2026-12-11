import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsNumber, IsOptional, IsString, IsUrl, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import type { CategoryInput } from '@ecommerce/types';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
// Empty optional fields from a form arrive as "": treat them as not given.
const emptyToUndefined = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || undefined : value);
// "" or null means "no parent" (a top-level category)
const emptyToNull = ({ value }: { value: unknown }) => (value === '' || value === null ? null : value);

export class CategoryInputDto implements CategoryInput {
  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(80)
  name: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'Slug can use lowercase letters, numbers and dashes, e.g. home-kitchen' })
  @MaxLength(80)
  slug?: string;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsString()
  parentId?: string | null;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUrl({ require_protocol: true, require_tld: false }, { message: 'Image must be a full link, starting with http:// or https://' })
  imageUrl?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @Matches(/^[a-z0-9-]+$/, { message: 'Icon must be a lucide icon name, e.g. cooking-pot' })
  @MaxLength(40)
  icon?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Order must be a whole number' })
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  // No @Type(() => Number) here: it would turn "" into 0 before the empty check runs,
  // silently setting a 0% commission instead of clearing it.
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === null ? null : typeof value === 'string' ? Number(value) : value))
  @ValidateIf((_, value) => value !== null)
  // Decorators run bottom-up, so the "must be a number" message comes first
  @Max(100, { message: 'Commission cannot be more than 100%' })
  @Min(0, { message: 'Commission cannot be negative' })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Commission must be a number with at most 2 decimals' })
  commissionRate?: number | null;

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
}
