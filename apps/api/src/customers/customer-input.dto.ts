import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsISO8601, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';
import type { CustomerInput, CustomerStatus, CustomerStatusInput } from '@ecommerce/types';

export const CUSTOMER_STATUSES: CustomerStatus[] = ['ACTIVE', 'BLOCKED'];

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
// Empty optional fields from a form arrive as "": for nullable columns that means "clear it".
const emptyToNull = ({ value }: { value: unknown }) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? null : typeof value === 'string' ? value.trim() : value;

// Body of POST /api/admin/customers and PATCH /api/admin/customers/:id.
// The service checks that a new customer gets a password, and that email and phone are free.
export class CustomerInputDto implements CustomerInput {
  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(100)
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Enter a valid email address' })
  @MaxLength(254)
  email: string;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @Matches(/^\+?[0-9][0-9 -]{5,18}[0-9]$/, { message: 'Enter a valid phone number, e.g. 01712345678' })
  phone?: string | null;

  // Not trimmed: spaces can be part of a password. "" means "don't change it".
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(128)
  password?: string;

  @IsOptional()
  @IsIn(CUSTOMER_STATUSES, { message: 'Status must be ACTIVE or BLOCKED' })
  status?: CustomerStatus;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsISO8601({ strict: true }, { message: 'Date of birth must be a date, e.g. 1995-04-21' })
  dateOfBirth?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(500)
  bio?: string | null;
}

// Body of PATCH /api/admin/customers/:id/status (block / unblock)
export class CustomerStatusDto implements CustomerStatusInput {
  @IsIn(CUSTOMER_STATUSES, { message: 'Status must be ACTIVE or BLOCKED' })
  status: CustomerStatus;
}
