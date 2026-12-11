import type { PublicUser } from "@ecommerce/types";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ADMIN_COOKIE, API_URL } from "./auth-config";

// The logged-in admin, or null: no cookie, an expired or forged token, an account that
// isn't an ADMIN (any more), or the API is down. The API decides, using the database.
// cache(): several calls while rendering one request make a single API call.
export const getCurrentAdmin = cache(async (): Promise<PublicUser | null> => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const user = (await res.json()) as PublicUser;
    return user.role === "ADMIN" ? user : null;
  } catch {
    return null;
  }
});

// Call at the top of every admin page, layout and server action that needs an admin.
// Anyone else is sent to the sign-in page.
export async function requireAdmin(): Promise<PublicUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/signin");
  return admin;
}

// The admin's token, for calling admin-only API routes: { Authorization: "Bearer …" }.
export async function authHeader(): Promise<Record<string, string>> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return token ? { Authorization: `Bearer ${token}` } : {};
}
