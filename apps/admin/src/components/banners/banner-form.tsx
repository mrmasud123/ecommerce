"use client";

import type { AdminBanner, BannerInput } from "@ecommerce/types";
import { useRef, useState, useTransition } from "react";
import { deleteBannerAction, saveBannerAction } from "@/app/actions/banners";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { DetailStat, FormCard, Labeled } from "@/components/common/form-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { withToast } from "@/components/ui/toast";
import { Link, useRouter } from "@/i18n/navigation";
import { TrashBinIcon } from "@/icons";
import { formatDate } from "@/lib/format";
import BannerImageField from "./banner-image-field";
import { fromLocalInput, toLocalInput } from "./banner-input";

const LINK_PATTERN = /^(\/(?!\/)\S*|https?:\/\/\S+)$/;

// Add / edit a home page hero slide. Fields follow the banners table and the API's checks.
export default function BannerForm({ banner }: { banner?: AdminBanner }) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string>();
  const top = useRef<HTMLDivElement>(null);
  const editing = Boolean(banner);

  const [eyebrow, setEyebrow] = useState(banner?.eyebrow ?? "");
  const [title, setTitle] = useState(banner?.title ?? "");
  const [subtitle, setSubtitle] = useState(banner?.subtitle ?? "");
  const [ctaLabel, setCtaLabel] = useState(banner?.ctaLabel ?? "");
  const [ctaUrl, setCtaUrl] = useState(banner?.ctaUrl ?? "");
  const [imageUrl, setImageUrl] = useState(banner?.imageUrl ?? "");
  const [mobileImageUrl, setMobileImageUrl] = useState(banner?.mobileImageUrl ?? "");
  const [sortOrder, setSortOrder] = useState(banner?.sortOrder?.toString() ?? "");
  const [isActive, setIsActive] = useState(banner?.isActive ?? true);
  const [startsAt, setStartsAt] = useState(toLocalInput(banner?.startsAt));
  const [endsAt, setEndsAt] = useState(toLocalInput(banner?.endsAt));
  // Two image fields can upload at once
  const [uploads, setUploads] = useState(0);
  const trackUpload = (busy: boolean) => setUploads((n) => n + (busy ? 1 : -1));

  function fail(message: string) {
    setError(message);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (!imageUrl) return fail("Upload an image for the slide.");
    if (Boolean(ctaLabel.trim()) !== Boolean(ctaUrl.trim())) return fail("The button needs both a text and a link, or neither.");
    if (ctaUrl.trim() && !LINK_PATTERN.test(ctaUrl.trim())) return fail("Button link must start with / (a page on the store) or https://.");
    if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) return fail("The end must be after the start.");

    const input: BannerInput = {
      placement: "HERO_SLIDER",
      eyebrow: eyebrow.trim() || undefined,
      title: title.trim() || undefined,
      subtitle: subtitle.trim() || undefined,
      ctaLabel: ctaLabel.trim() || undefined,
      ctaUrl: ctaUrl.trim() || undefined,
      imageUrl,
      mobileImageUrl: mobileImageUrl || undefined,
      sortOrder: sortOrder === "" ? undefined : Number(sortOrder),
      isActive,
      startsAt: fromLocalInput(startsAt),
      endsAt: fromLocalInput(endsAt),
    };
    const name = input.title ?? "Slide";

    startSaving(async () => {
      const result = await withToast(saveBannerAction(banner?.id ?? null, input), {
        loading: editing ? "Saving slide…" : "Creating slide…",
        success: editing ? `“${name}” saved` : `“${name}” created`,
        error: editing ? "Couldn't save the slide" : "Couldn't create the slide",
      });
      if ("error" in result) return fail(result.error);
      if (editing) {
        router.replace(`/banners/${result.id}`);
        router.refresh();
      } else {
        router.push("/banners");
      }
    });
  }

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDeleting] = useTransition();
  function remove() {
    if (!banner) return;
    setConfirmDelete(false);
    startDeleting(async () => {
      const result = await withToast(deleteBannerAction(banner.id), {
        loading: "Deleting slide…",
        success: "Slide deleted",
        error: "Couldn't delete the slide",
      });
      if (result.error) return fail(result.error);
      router.push("/banners");
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-3" noValidate>
      <div ref={top} className="scroll-mt-24 xl:col-span-3" />
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 xl:col-span-3 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {/* ── Main column ── */}
      <div className="space-y-6 xl:col-span-2">
        <FormCard title="Image" subtitle="The photo fills the whole slide. Text sits over its lower-left corner.">
          <BannerImageField
            value={imageUrl}
            onChange={setImageUrl}
            onUploadingChange={trackUpload}
            aspect="aspect-[16/6]"
            hint="Required. JPG, PNG, WebP, GIF or AVIF, up to 5 MB. Wide images look best: at least 1920 × 720."
          />
        </FormCard>

        <FormCard title="Text" subtitle="All optional. Leave empty for an image-only slide.">
          <Labeled label={`Small heading (${eyebrow.length}/60)`} htmlFor="eyebrow" hint="The small line above the title, e.g. Home & Kitchen.">
            <Input id="eyebrow" maxLength={60} value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} placeholder="Alimon Express" />
          </Labeled>
          <Labeled label={`Title (${title.length}/80)`} htmlFor="title">
            <Input id="title" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Everyday, elevated." />
          </Labeled>
          <Labeled label={`Subtitle (${subtitle.length}/200)`} htmlFor="subtitle" hint="A short line under the title.">
            <Textarea id="subtitle" rows={2} maxLength={200} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          </Labeled>
        </FormCard>

        <FormCard title="Button" subtitle="Optional. Fill both fields to show a button.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Labeled label="Button text" htmlFor="ctaLabel">
              <Input id="ctaLabel" maxLength={30} value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} placeholder="Shop now" />
            </Labeled>
            <Labeled label="Button link" htmlFor="ctaUrl" hint="A store page, e.g. /shop?category=home-kitchen, or a full https:// link.">
              <Input id="ctaUrl" maxLength={500} value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} placeholder="/shop" />
            </Labeled>
          </div>
        </FormCard>
      </div>

      {/* ── Side column ── */}
      <div className="space-y-6">
        <FormCard title="Visibility">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">Show on the store</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">Hidden slides stay here but leave the home page.</span>
            </span>
            <Switch checked={isActive} onCheckedChange={(checked) => setIsActive(Boolean(checked))} />
          </label>
          <Labeled label="Order" htmlFor="sortOrder" hint="Lower numbers come first. Empty puts a new slide at the end.">
            <Input id="sortOrder" type="number" min="0" max="9999" step="1" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
          </Labeled>
        </FormCard>

        <FormCard title="Schedule" subtitle="Optional. In your local time.">
          <Labeled label="Show from" htmlFor="startsAt" hint="Empty: right away.">
            <Input id="startsAt" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
          </Labeled>
          <Labeled label="Show until" htmlFor="endsAt" hint="Empty: no end.">
            <Input id="endsAt" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
          </Labeled>
        </FormCard>

        <FormCard title="Mobile image" subtitle="Optional. Shown on phones instead of the main image.">
          <BannerImageField
            value={mobileImageUrl}
            onChange={setMobileImageUrl}
            onUploadingChange={trackUpload}
            aspect="aspect-[4/5]"
            previewClassName="max-w-48"
            hint="A taller image, e.g. 1080 × 1350."
          />
        </FormCard>

        {banner && (
          <FormCard title="Details">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <DetailStat label="Created" value={formatDate(banner.createdAt)} />
              <DetailStat label="Updated" value={formatDate(banner.updatedAt)} />
            </dl>
            <div className="border-t border-gray-100 pt-4 dark:border-gray-800">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setConfirmDelete(true)}
                className="w-full text-red-600 dark:text-red-400"
              >
                <TrashBinIcon className="size-4" />
                {deleting ? "Deleting…" : "Delete slide"}
              </Button>
            </div>
          </FormCard>
        )}

        <div className="sticky bottom-4 z-10 flex gap-3 rounded-2xl border border-gray-200 bg-white/90 p-3 shadow-theme-lg backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
          <Button render={<Link href="/banners" />} nativeButton={false} variant="outline" className="flex-1">
            Cancel
          </Button>
          <Button type="submit" disabled={saving || uploads > 0} className="flex-1">
            {saving ? "Saving…" : editing ? "Save changes" : "Create slide"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete “${banner?.title ?? "this slide"}”?`}
        description="This can't be undone. To take it off the home page for now, turn off “Show on the store” instead."
        confirmLabel="Delete"
        destructive
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
    </form>
  );
}
