import type { Role } from '@ecommerce/types';

// A row of the users table, as the API uses it (camelCase).
export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
};

// The same row exactly as PostgreSQL returns it (snake_case columns).
export type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
};
