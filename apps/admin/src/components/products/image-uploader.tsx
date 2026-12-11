"use client";

import { useRef, useState } from "react";
import { uploadImageAction } from "@/app/actions/uploads";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ArrowLeftIcon, ArrowRightIcon, TrashBinIcon, UploadIcon } from "@/icons";
import { cn } from "@/utils";

export type ImageRow = { key: string; url: string; alt: string };

const MAX_IMAGES = 12; // the API's limit
const MAX_BYTES = 5 * 1024 * 1024;
export const newKey = () => Math.random().toString(36).slice(2, 10);

// Product photos (product_images): upload from the computer, reorder, remove.
// The first one is the main photo (products.image_url).
export default function ImageUploader({
  images,
  onChange,
}: {
  images: ImageRow[];
  onChange: (images: ImageRow[] | ((old: ImageRow[]) => ImageRow[])) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string>();
  const [dragging, setDragging] = useState(false);

  async function upload(files: File[]) {
    setError(undefined);
    const room = MAX_IMAGES - images.length;
    if (room <= 0) return setError(`A product can have at most ${MAX_IMAGES} photos.`);
    const picked = files.filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (picked.length === 0) return setError("Choose image files (JPG, PNG, WebP, GIF or AVIF).");
    const tooBig = picked.find((f) => f.size > MAX_BYTES);
    if (tooBig) return setError(`${tooBig.name} is too big. The limit is 5 MB.`);

    setUploading(picked.length);
    // One at a time, so the photos keep the order they were picked in
    for (const file of picked) {
      const data = new FormData();
      data.append("file", file);
      try {
        const result = await uploadImageAction("products", data);
        if ("url" in result) onChange((old) => [...old, { key: newKey(), url: result.url, alt: "" }]);
        else setError(result.error);
      } catch {
        setError("An upload failed. Please try again.");
      }
      setUploading((n) => n - 1);
    }
  }

  const move = (index: number, by: number) =>
    onChange((old) => {
      const next = [...old];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      return next;
    });

  return (
    <div className="space-y-4">
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = ""; // picking the same file again should still work
          void upload(files);
        }}
      />

      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void upload(Array.from(e.dataTransfer.files));
        }}
        disabled={uploading > 0 || images.length >= MAX_IMAGES}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60",
          dragging
            ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10"
            : "border-gray-300 hover:border-brand-400 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-white/3",
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-400">
          {uploading > 0 ? <Spinner className="size-6" /> : <UploadIcon className="size-6" />}
        </span>
        <span className="text-sm font-medium text-gray-800 dark:text-white/90">
          {uploading > 0 ? `Uploading ${uploading}…` : "Drop photos here or click to upload"}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          JPG, PNG, WebP, GIF or AVIF · up to 5 MB each · {images.length}/{MAX_IMAGES}
        </span>
      </button>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {images.map((img, i) => (
            <li
              key={img.key}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
            >
              <div className="relative aspect-square bg-gray-50 dark:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt} className="size-full object-cover" />
                {i === 0 && (
                  <span className="absolute start-2 top-2 rounded-md bg-brand-500 px-2 py-0.5 text-xs font-medium text-white">
                    Main
                  </span>
                )}
                <div className="absolute inset-x-2 bottom-2 flex justify-between opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                  <span className="flex gap-1">
                    <Button type="button" size="icon-xs" variant="outline" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move left">
                      <ArrowLeftIcon className="size-4 rtl:rotate-180" />
                    </Button>
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="outline"
                      disabled={i === images.length - 1}
                      onClick={() => move(i, 1)}
                      aria-label="Move right"
                    >
                      <ArrowRightIcon className="size-4 rtl:rotate-180" />
                    </Button>
                  </span>
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="outline"
                    onClick={() => onChange((old) => old.filter((x) => x.key !== img.key))}
                    aria-label="Remove photo"
                    className="text-red-600"
                  >
                    <TrashBinIcon className="size-4" />
                  </Button>
                </div>
              </div>
              <input
                value={img.alt}
                maxLength={200}
                onChange={(e) =>
                  onChange((old) => old.map((x) => (x.key === img.key ? { ...x, alt: e.target.value } : x)))
                }
                placeholder="Alt text (optional)"
                aria-label="Alt text"
                className="w-full border-t border-gray-100 bg-transparent px-3 py-2 text-xs text-gray-700 outline-none placeholder:text-gray-400 dark:border-gray-800 dark:text-gray-300"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
