"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiError, AuthResponse } from "@ecommerce/types";
import { API_URL, SESSION_COOKIE } from "@/lib/session";

export type AuthFormState = {
  error?: string;
  values?: { name?: string; email?: string; remember?: boolean; terms?: boolean };
};

const SEVEN_DAYS = 60 * 60 * 24 * 7; // matches the API's token lifetime

export async function loginAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const remember = formData.get("remember") === "on";

  const result = await callAuthApi("/auth/login", { email, password });
  if ("error" in result) return { error: result.error, values: { email, remember } };

  await startSession(result.accessToken, remember);
  redirect("/my-account");
}

export async function registerAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const terms = formData.get("terms") === "on";
  if (!terms) {
    return { error: "Please accept the Terms and Privacy Policy.", values: { name, email } };
  }

  const result = await callAuthApi("/auth/register", { name, email, password });
  if ("error" in result) return { error: result.error, values: { name, email, terms } };

  await startSession(result.accessToken, true);
  redirect("/my-account");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

async function callAuthApi(path: string, body: object): Promise<AuthResponse | { error: string }> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    return { error: "Can't reach the server right now. Please try again." };
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as ApiError | null;
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    return { error: message ?? "Something went wrong. Please try again." };
  }
  return (await res.json()) as AuthResponse;
}

async function startSession(token: string, remember: boolean) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // Without "remember me" the cookie is cleared when the browser closes.
    ...(remember ? { maxAge: SEVEN_DAYS } : {}),
  });
}
