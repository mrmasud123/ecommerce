import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { PublicUser } from "@ecommerce/types";

// The admin panel has its own cookie. On localhost all ports share cookies,
// so this must not be the storefront's "access_token".
export const ADMIN_COOKIE = "admin_token";
export const API_URL = process.env.API_URL ?? "http://localhost:4000/api";

// The logged-in admin, or null if there's no session, it expired, or the account isn't an ADMIN.
// cache() means several calls during one page render make only one API request.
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
    return null; // API not reachable
  }
});

// Call at the top of every admin page (and every admin server action).
// Sends anyone who isn't a logged-in admin to /login.
export async function requireAdmin(): Promise<PublicUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/login");
  return admin;
}
