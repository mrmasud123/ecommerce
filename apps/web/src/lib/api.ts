// Helper for calling the NestJS API (apps/api).
// Pages still use the mock data in ./data.ts; switch them over to this one by one.
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`API request failed: GET ${path} → ${res.status}`);
  }
  return res.json() as Promise<T>;
}
