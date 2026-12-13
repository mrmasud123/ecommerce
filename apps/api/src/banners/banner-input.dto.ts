import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsIn, IsInt, IsOptional, IsString, IsUrl, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import type { BannerInput, BannerPlacement } from '@ecommerce/types';

export const PLACEMENTS: BannerPlacement[] = ['HERO_SLIDER', 'HOME_PROMO', 'CATEGORY_TOP', 'POPUP'];

// Empty optional fields from a form arrive as "": treat them as not given.
const emptyToUndefined = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || undefined : value);
// "" or null means "no date"
const emptyToNull = ({ value }: { value: unknown }) => (value === '' || value === null ? null : value);
const imageLink = { message: 'Image must be a full link, starting with http:// or https://' };

export class BannerInputDto implements BannerInput {
  @IsOptional()
  @IsIn(PLACEMENTS, { message: `Placement must be one of: ${PLACEMENTS.join(', ')}` })
  placement?: BannerPlacement;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(60)
  eyebrow?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(80)
  title?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(200)
  subtitle?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(30)
  ctaLabel?: string;

  // A path on the store (/shop?category=home-kitchen) or a full http(s) link
  @IsOptional()
  @Transform(emptyToUndefined)
  @Matches(/^(\/(?!\/)\S*|https?:\/\/\S+)$/, { message: 'Button link must start with / (a page on the store) or http:// / https://' })
  @MaxLength(500)
  ctaUrl?: string;

  @Transform(emptyToUndefined)
  @IsUrl({ require_protocol: true, require_tld: false }, imageLink)
  imageUrl: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsUrl({ require_protocol: true, require_tld: false }, imageLink)
  mobileImageUrl?: string;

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
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsDateString({}, { message: 'Start must be a date and time' })
  startsAt?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsDateString({}, { message: 'End must be a date and time' })
  endsAt?: string | null;
}
