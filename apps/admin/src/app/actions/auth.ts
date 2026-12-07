"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiError, AuthResponse } from "@ecommerce/types";
import { ADMIN_COOKIE, API_URL } from "@/lib/session";

export type LoginFormState = {
  error?: string;
  email?: string;
};

const TWELVE_HOURS = 60 * 60 * 12;

export async function adminLoginAction(_prev: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  let res: Response;
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
  } catch {
    return { error: "Can't reach the API. Is it running?", email };
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as ApiError | null;
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    return { error: message ?? "Something went wrong. Please try again.", email };
  }

  const { accessToken, user } = (await res.json()) as AuthResponse;

  // Correct password, but a customer or vendor account: no session for them here.
  if (user.role !== "ADMIN") {
    return { error: "This account doesn't have admin access.", email };
  }

  (await cookies()).set(ADMIN_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: TWELVE_HOURS, // admins log in again after 12 hours
  });
  redirect("/");
}

export async function adminLogoutAction() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/login");
}
