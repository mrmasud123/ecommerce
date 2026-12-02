// Helper for calling the NestJS API (apps/api) from server components.
const API_URL = process.env.API_URL ?? "http://localhost:4000/api";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`API request failed: GET ${path} → ${res.status}`);
  }
  return res.json() as Promise<T>;
}
