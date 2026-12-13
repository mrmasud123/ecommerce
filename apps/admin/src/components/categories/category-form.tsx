"use client";

import type { AdminCategory, CategoryInput } from "@ecommerce/types";
import { useRef, useState, useTransition } from "react";
import { deleteCategoriesAction, saveCategoryAction } from "@/app/actions/categories";
import { uploadImageAction } from "@/app/actions/uploads";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { DetailStat, FormCard, Labeled } from "@/components/common/form-card";
import SearchSelect from "@/components/common/search-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { withToast } from "@/components/ui/toast";
import { Link, useRouter } from "@/i18n/navigation";
import { FolderIcon, TrashBinIcon, UploadIcon } from "@/icons";
import { formatDate } from "@/lib/format";
import { slugify } from "./category-input";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Add / edit a category. Fields follow the categories table and the API's checks.
export default function CategoryForm({
  category,
  parents,
  defaultParentId,
}: {
  category?: AdminCategory;
  parents: AdminCategory[]; // top-level categories (sub-categories can only go under these)
  defaultParentId?: string;
}) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string>();
  const top = useRef<HTMLDivElement>(null);
  const editing = Boolean(category);

  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  // While adding, the slug follows the name until the admin edits it
  const [slugTouched, setSlugTouched] = useState(editing);
  const [parentId, setParentId] = useState(category?.parentId ?? defaultParentId ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [imageUrl, setImageUrl] = useState(category?.imageUrl ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "");
  const [sortOrder, setSortOrder] = useState(category?.sortOrder?.toString() ?? "");
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(category?.isFeatured ?? false);
  const [commissionRate, setCommissionRate] = useState(category?.commissionRate?.toString() ?? "");
  const [metaTitle, setMetaTitle] = useState(category?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(category?.metaDescription ?? "");

  // A category with sub-categories must stay top-level; it can't be its own parent either
  const canHaveParent = !category || category.childCount === 0;
  const parentChoices = parents.filter((p) => p.id !== category?.id);

  function fail(message: string) {
    setError(message);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ─── Image ───
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState<string>();

  async function pickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImageError(undefined);
    if (!file.type.startsWith("image/")) return setImageError("Choose an image file (JPG, PNG, WebP, GIF or AVIF).");
    if (file.size > MAX_IMAGE_BYTES) return setImageError("The image is too big. The limit is 5 MB.");
    const data = new FormData();
    data.append("file", file);
    setUploading(true);
    try {
      const result = await uploadImageAction("categories", data);
      if ("url" in result) setImageUrl(result.url);
      else setImageError(result.error);
    } catch {
      setImageError("The upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  // ─── Save / delete ───
  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    if (name.trim().length < 2) return fail("Name must be at least 2 characters.");

    const input: CategoryInput = {
      name: name.trim(),
      slug: slug.trim() || undefined,
      parentId: parentId || null,
      description: description.trim() || undefined,
      imageUrl: imageUrl || undefined,
      icon: icon.trim() || undefined,
      sortOrder: sortOrder === "" ? undefined : Number(sortOrder),
      isActive,
      isFeatured,
      commissionRate: commissionRate === "" ? null : Number(commissionRate),
      metaTitle: metaTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
    };

    startSaving(async () => {
      const result = await withToast(saveCategoryAction(category?.id ?? null, input), {
        loading: editing ? "Saving category…" : "Creating category…",
        success: editing ? `“${input.name}” saved` : `“${input.name}” created`,
        error: editing ? "Couldn't save the category" : "Couldn't create the category",
      });
      if ("error" in result) return fail(result.error);
      if (editing) {
        router.replace(`/categories/${result.id}`);
        router.refresh();
      } else {
        router.push(`/categories/${result.id}`);
      }
    });
  }

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDeleting] = useTransition();
  function remove() {
    if (!category) return;
    setConfirmDelete(false);
    startDeleting(async () => {
      const result = await withToast(deleteCategoriesAction([category.id]), {
        loading: "Deleting category…",
        success: `“${category.name}” deleted`,
        error: "Couldn't delete the category",
      });
      if (result.error) return fail(result.error);
      router.push("/categories");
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
        <FormCard title="Basic information">
          <Labeled label="Name" required htmlFor="name">
            <Input
              id="name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g. Cookware"
            />
          </Labeled>
          <Labeled label="Slug" htmlFor="slug" hint="Used in the shop link: /shop?category=… Lowercase letters, numbers and dashes.">
            <Input
              id="slug"
              maxLength={80}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value.toLowerCase());
                setSlugTouched(true);
              }}
              placeholder="cookware"
            />
          </Labeled>
          <Labeled
            label="Parent category"
            htmlFor="parentId"
            hint={
              canHaveParent
                ? "Leave empty for a top-level category."
                : `It has ${category?.childCount} sub-categories, so it stays top-level.`
            }
          >
            <SearchSelect
              id="parentId"
              options={parentChoices.map((p) => ({ value: p.id, label: p.isActive ? p.name : `${p.name} (hidden)` }))}
              value={parentId}
              onChange={setParentId}
              placeholder="None — top-level category"
              clearable
              disabled={!canHaveParent}
            />
          </Labeled>
          <Labeled label={`Description (${description.length}/500)`} htmlFor="description" hint="A short line shown on the category page.">
            <Textarea id="description" rows={3} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
          </Labeled>
        </FormCard>

        <FormCard title="Image" subtitle="Shown on category tiles. Without an image, the icon is used.">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-white/5">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="" className="size-full object-cover" />
              ) : (
                <FolderIcon className="size-8 text-gray-400" />
              )}
            </div>
            <div className="flex-1 space-y-4">
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={pickImage}
                className="sr-only"
              />
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" disabled={uploading} onClick={() => fileInput.current?.click()}>
                  {uploading ? <Spinner className="size-4" /> : <UploadIcon className="size-4" />}
                  {uploading ? "Uploading…" : imageUrl ? "Change image" : "Upload image"}
                </Button>
                {imageUrl && !uploading && (
                  <Button type="button" variant="ghost" onClick={() => setImageUrl("")} className="text-red-600">
                    <TrashBinIcon className="size-4" />
                    Remove
                  </Button>
                )}
              </div>
              {imageError ? (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {imageError}
                </p>
              ) : (
                <p className="text-xs text-gray-500 dark:text-gray-400">JPG, PNG, WebP, GIF or AVIF, up to 5 MB. A square image looks best.</p>
              )}
              <Labeled label="Icon (when there is no image)" htmlFor="icon" hint="A lucide icon name, e.g. cooking-pot, smartphone, lamp.">
                <Input
                  id="icon"
                  maxLength={40}
                  value={icon}
                  onChange={(e) => setIcon(e.target.value.toLowerCase())}
                  placeholder="cooking-pot"
                />
              </Labeled>
            </div>
          </div>
        </FormCard>

        <FormCard title="Search engines" subtitle="Optional. Leave empty to use the name and description.">
          <Labeled label={`Page title (${metaTitle.length}/70)`} htmlFor="metaTitle">
            <Input id="metaTitle" maxLength={70} value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
          </Labeled>
          <Labeled label={`Description (${metaDescription.length}/170)`} htmlFor="metaDescription">
            <Textarea id="metaDescription" rows={2} maxLength={170} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} />
          </Labeled>
        </FormCard>
      </div>

      {/* ── Side column ── */}
      <div className="space-y-6">
        <FormCard title="Visibility">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">Show on the store</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">Hidden categories, and their sub-categories, disappear from the shop.</span>
            </span>
            <Switch checked={isActive} onCheckedChange={(checked) => setIsActive(Boolean(checked))} />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">Featured</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">Shown in “Shop by Category” on the home page.</span>
            </span>
            <Switch checked={isFeatured} onCheckedChange={(checked) => setIsFeatured(Boolean(checked))} />
          </label>
          <Labeled label="Order" htmlFor="sortOrder" hint="Lower numbers come first. Empty puts a new category at the end.">
            <Input id="sortOrder" type="number" min="0" max="9999" step="1" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
          </Labeled>
        </FormCard>

        <FormCard title="Vendor commission">
          <Labeled label="Commission (%)" htmlFor="commissionRate" hint="Optional. Overrides each vendor's own rate for products in this category.">
            <Input
              id="commissionRate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
              placeholder="Use the vendor's rate"
            />
          </Labeled>
        </FormCard>

        {category && (
          <FormCard title="Details">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <DetailStat label="Products" value={category.productCount} />
              <DetailStat label="Sub-categories" value={category.parentId ? "—" : category.childCount} />
              <DetailStat label="Created" value={formatDate(category.createdAt)} />
              <DetailStat label="Updated" value={formatDate(category.updatedAt)} />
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
                {deleting ? "Deleting…" : "Delete category"}
              </Button>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Only empty categories can be deleted. To take one off the store, turn off “Show on the store”.
              </p>
            </div>
          </FormCard>
        )}

        <div className="sticky bottom-4 z-10 flex gap-3 rounded-2xl border border-gray-200 bg-white/90 p-3 shadow-theme-lg backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
          <Button render={<Link href="/categories" />} nativeButton={false} variant="outline" className="flex-1">
            Cancel
          </Button>
          <Button type="submit" disabled={saving || uploading} className="flex-1">
            {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete “${category?.name}”?`}
        description="This can't be undone."
        confirmLabel="Delete"
        destructive
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
    </form>
  );
}
