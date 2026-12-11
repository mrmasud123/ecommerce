// Calling the NestJS API (apps/api) from server components and server actions.
import type { ApiError } from "@ecommerce/types";
import { API_URL } from "./auth-config";
import { authHeader } from "./session";

// GET an admin-only route. Throws if the API answers with an error.
export async function adminApiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { headers: await authHeader(), cache: "no-store" });
  if (!res.ok) throw new Error(`API request failed: GET ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

// Send JSON to an admin-only route (POST, PATCH, DELETE).
// Never throws: on failure it returns the API's message, ready to show to the admin.
export async function adminApiSend<T>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Can't reach the server. Please try again in a moment." };
  }
  if (!res.ok) return { ok: false, error: await errorMessage(res) };
  // 204 No Content (after a delete) has no body
  const text = await res.text();
  return { ok: true, data: (text ? JSON.parse(text) : undefined) as T };
}

export async function errorMessage(res: Response): Promise<string> {
  const data = (await res.json().catch(() => null)) as ApiError | null;
  const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
  return message ?? "Something went wrong. Please try again.";
}
