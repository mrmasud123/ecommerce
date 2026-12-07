// Helpers for calling the NestJS API (apps/api) from server components and server actions.
import { cookies } from "next/headers";
import type { ApiError } from "@ecommerce/types";
import { ADMIN_COOKIE, API_URL } from "./session";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`API request failed: GET ${path} → ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// The logged-in admin's token as an Authorization header, for admin-only API routes.
async function authHeader(): Promise<Record<string, string>> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// GET an admin-only route.
export async function adminApiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { headers: await authHeader(), cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API request failed: GET ${path} → ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

// POST JSON to an admin-only route. Never throws: returns the API's error message instead.
export async function adminApiPost<T>(path: string, body: unknown): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Can't reach the API. Is it running?" };
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as ApiError | null;
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    return { ok: false, error: message ?? "Something went wrong. Please try again." };
  }
  return { ok: true, data: (await res.json()) as T };
}
