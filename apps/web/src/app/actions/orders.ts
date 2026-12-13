"use server";

import { cookies } from "next/headers";
import type { ApiError, PlacedOrder, PlaceOrderInput } from "@ecommerce/types";
import { API_URL, SESSION_COOKIE } from "@/lib/session";

export type PlaceOrderResult = { order: PlacedOrder } | { error: string };

// Sends the checkout to the API. Login is optional:
// a logged-in customer's token goes along so the order is saved to their account,
// and a guest's order is saved with the name and phone from the form.
export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers,
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { error: "Can't reach the server right now. Please try again." };
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as ApiError | null;
    const message = Array.isArray(data?.message) ? data.message[0] : data?.message;
    return { error: message ?? "We couldn't place your order. Please try again." };
  }

  return { order: (await res.json()) as PlacedOrder };
}
