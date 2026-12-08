"use server";

import type { ApiError, AuthResponse } from "@ecommerce/types";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, API_URL } from "@/lib/auth-config";

export type LoginInput = { email: string; password: string; keepLoggedIn?: boolean };
export type LoginResult = { error: string };

const TWELVE_HOURS = 60 * 60 * 12;
const SEVEN_DAYS = 60 * 60 * 24 * 7; // the API's tokens last 7 days

// Check the email and password with the API. On success, keep the token in an
// httpOnly cookie (page scripts can't read it) and go to the dashboard.
// On failure, return the message to show on the form.
export async function loginAction(input: LoginInput): Promise<LoginResult> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: input.email, password: input.password }),
      cache: "no-store",
    });
  } catch {
    return { error: "Can't reach the server. Please try again in a moment." };
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as ApiError | null;
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    return { error: message ?? "Something went wrong. Please try again." };
  }

  const { accessToken, user } = (await res.json()) as AuthResponse;

  // Right password, but a customer or vendor account: no admin session for them.
  if (user.role !== "ADMIN") {
    return { error: "This account doesn't have admin access." };
  }

  (await cookies()).set(ADMIN_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    // "Keep me logged in": 7 days. Otherwise sign in again after 12 hours.
    maxAge: input.keepLoggedIn ? SEVEN_DAYS : TWELVE_HOURS,
  });
  redirect("/");
}

export async function logoutAction() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/signin");
}
