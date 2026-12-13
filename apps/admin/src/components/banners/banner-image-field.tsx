"use client";

import { useRef, useState } from "react";
import { uploadImageAction } from "@/app/actions/uploads";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FileImageIcon, TrashBinIcon, UploadIcon } from "@/icons";
import { cn } from "@/utils";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface BannerImageFieldProps {
  value: string;
  onChange: (url: string) => void;
  onUploadingChange: (uploading: boolean) => void;
  hint: string;
  aspect: string; // preview shape, e.g. "aspect-[16/6]"
  previewClassName?: string;
}

// Upload / replace / remove one banner image, with a preview in the shape the store shows it
export default function BannerImageField({ value, onChange, onUploadingChange, hint, aspect, previewClassName }: BannerImageFieldProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>();

  function setBusy(busy: boolean) {
    setUploading(busy);
    onUploadingChange(busy);
  }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(undefined);
    if (!file.type.startsWith("image/")) return setError("Choose an image file (JPG, PNG, WebP, GIF or AVIF).");
    if (file.size > MAX_IMAGE_BYTES) return setError("The image is too big. The limit is 5 MB.");
    const data = new FormData();
    data.append("file", file);
    setBusy(true);
    try {
      const result = await uploadImageAction("banners", data);
      if ("url" in result) onChange(result.url);
      else setError(result.error);
    } catch {
      setError("The upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "flex w-full items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-white/5",
          aspect,
          previewClassName,
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-full object-cover" />
        ) : (
          <FileImageIcon className="size-8 text-gray-400" />
        )}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={pick}
        className="sr-only"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={uploading} onClick={() => fileInput.current?.click()}>
          {uploading ? <Spinner className="size-4" /> : <UploadIcon className="size-4" />}
          {uploading ? "Uploading…" : value ? "Change image" : "Upload image"}
        </Button>
        {value && !uploading && (
          <Button type="button" variant="ghost" onClick={() => onChange("")} className="text-red-600">
            <TrashBinIcon className="size-4" />
            Remove
          </Button>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : (
        <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      )}
    </div>
  );
}
