export type Role = 'CUSTOMER' | 'VENDOR' | 'ADMIN';

// A user as the API returns it. Never includes the password hash.
export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string; // ISO date
};

export type AuthResponse = {
  accessToken: string;
  user: PublicUser;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

// Error body the API returns (NestJS default shape)
export type ApiError = {
  statusCode: number;
  message: string | string[];
  error?: string;
};
