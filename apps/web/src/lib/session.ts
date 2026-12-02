import { cookies } from "next/headers";
import type { PublicUser } from "@ecommerce/types";

// Server-side only: the login token lives in an httpOnly cookie that browser JavaScript can't read.
export const SESSION_COOKIE = "access_token";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

// Returns the logged-in user, or null if there's no valid session.
export async function getCurrentUser(): Promise<PublicUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicUser;
  } catch {
    return null; // API not reachable
  }
}
