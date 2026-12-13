"use server";

import { API_URL } from "@/lib/auth-config";
import { errorMessage } from "@/lib/api";
import { authHeader, requireAdmin } from "@/lib/session";

export type UploadResult = { url: string } | { error: string };

// Send an image picked in the browser to the API, which saves it and returns its link.
// formData: "file" (the image). folder: which uploads folder it goes in.
export async function uploadImageAction(folder: "products" | "categories" | "banners", formData: FormData): Promise<UploadResult> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image to upload." };

  const body = new FormData();
  body.append("file", file, file.name);
  let res: Response;
  try {
    res = await fetch(`${API_URL}/admin/uploads?folder=${folder}`, {
      method: "POST",
      headers: await authHeader(),
      body,
      cache: "no-store",
    });
  } catch {
    return { error: "Can't reach the server. Please try again in a moment." };
  }
  if (res.status === 413) return { error: `${file.name} is too big. The limit is 5 MB.` };
  if (!res.ok) return { error: await errorMessage(res) };
  const data = (await res.json()) as { url: string };
  return { url: data.url };
}
