// Shared by proxy.ts, lib/session.ts and the auth actions.

// The admin panel has its own cookie. On localhost every port shares cookies,
// so it must not reuse the storefront's cookie name.
export const ADMIN_COOKIE = "admin_token";

// The NestJS API (apps/api). Set API_URL in apps/admin/.env to change it.
export const API_URL = process.env.API_URL ?? "http://localhost:4000/api";
