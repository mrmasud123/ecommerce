"use client";

import type { ProductDetail, ProductInput, ProductStatus } from "@ecommerce/types";
import { useRef, useState, useTransition } from "react";
import { saveProductAction } from "@/app/actions/products";
import { createHouseVendorAction } from "@/app/actions/vendors";
import { DetailStat, FormCard, Labeled } from "@/components/common/form-card";
import SearchSelect, { type SearchOption } from "@/components/common/search-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { withToast } from "@/components/ui/toast";
import { Link, useRouter } from "@/i18n/navigation";
import { PlusIcon, TrashBinIcon } from "@/icons";
import { formatDate } from "@/lib/format";
import ImageUploader, { newKey, type ImageRow } from "./image-uploader";
import { PRODUCT_STATUSES } from "./product-status";
import { cleanOptions, fromProduct, variantsInput, type OptionRow, type VariantFields } from "./variants";
import VariantsEditor from "./variants-editor";

type SpecRow = { key: string; label: string; value: string };

// Add / edit a product. Field names and limits follow the products table and the API's checks.
export default function ProductForm({
  product,
  categoryOptions,
  vendorOptions: initialVendors,
}: {
  product?: ProductDetail;
  categoryOptions: SearchOption[];
  vendorOptions: SearchOption[];
}) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState<string>();
  const top = useRef<HTMLDivElement>(null);
  const editing = Boolean(product);

  // ─── products ───
  const [name, setName] = useState(product?.name ?? "");
  const [shortDescription, setShortDescription] = useState(product?.shortDescription ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [highlights, setHighlights] = useState((product?.highlights ?? []).join("\n"));
  const [tags, setTags] = useState((product?.tags ?? []).join(", "));
  const [status, setStatus] = useState<ProductStatus>(product?.status ?? "ACTIVE");
  const [rejectionReason, setRejectionReason] = useState(product?.rejectionReason ?? "");
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [weightGrams, setWeightGrams] = useState(product?.weightGrams?.toString() ?? "");
  const [metaTitle, setMetaTitle] = useState(product?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(product?.metaDescription ?? "");
  const [vendors, setVendors] = useState(initialVendors);
  const [vendorId, setVendorId] = useState(product?.vendorId ?? (initialVendors.length === 1 ? initialVendors[0].value : ""));
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");

  // ─── product_images, product_specifications ───
  const [images, setImages] = useState<ImageRow[]>(
    product?.images.map((img) => ({ key: img.id, url: img.url, alt: img.alt ?? "" })) ?? [],
  );
  const [specs, setSpecs] = useState<SpecRow[]>(
    product?.specifications.map((s) => ({ key: newKey(), ...s })) ?? [],
  );

  // ─── product_options, product_variants ───
  const initial = product ? fromProduct(product) : { options: [], variants: {} };
  const [options, setOptions] = useState<OptionRow[]>(initial.options);
  const [variants, setVariants] = useState<Record<string, VariantFields>>(initial.variants);

  function fail(message: string) {
    setError(message);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);

    if (!vendorId) return fail("Choose the vendor that sells this product.");
    if (!categoryId) return fail("Choose a category.");
    const cleanOpts = cleanOptions(options);
    const v = variantsInput(cleanOpts, variants);
    if ("error" in v) return fail(v.error);

    const input: ProductInput = {
      vendorId,
      categoryId,
      name: name.trim(),
      shortDescription: shortDescription.trim() || undefined,
      description: description.trim(),
      highlights: highlights.split("\n").map((h) => h.trim()).filter(Boolean),
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      status,
      rejectionReason: status === "REJECTED" ? rejectionReason.trim() : undefined,
      isFeatured,
      weightGrams: weightGrams === "" ? undefined : Number(weightGrams),
      metaTitle: metaTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
      images: images.map(({ url, alt }) => ({ url, alt: alt.trim() || undefined })),
      specifications: specs
        .map(({ label, value }) => ({ label: label.trim(), value: value.trim() }))
        .filter((s) => s.label && s.value),
      options: cleanOpts,
      variants: v.variants,
    };

    startSaving(async () => {
      const result = await withToast(saveProductAction(product?.id ?? null, input), {
        loading: editing ? "Saving product…" : "Creating product…",
        success: editing ? `“${input.name}” saved` : `“${input.name}” created`,
        error: editing ? "Couldn't save the product" : "Couldn't create the product",
      });
      if ("error" in result) return fail(result.error);
      // The page shows "Created" / "Saved" and reloads the product (new variant ids, SKUs made by the API…)
      // if (editing) {
      //   router.replace(`/products/${result.id}?saved=1`);
      //   router.refresh();
      // } else {
      //   router.push(`/products/${result.id}?created=1`);
      // }
      router.push('/products');
    });
  }

  const [creatingVendor, startCreatingVendor] = useTransition();
  function createStoreVendor() {
    startCreatingVendor(async () => {
      const result = await createHouseVendorAction();
      if (result.error || !result.vendor) return fail(result.error ?? "Couldn't create the store's shop.");
      const option = { value: result.vendor.id, label: result.vendor.shopName };
      setVendors((old) => [...old, option]);
      setVendorId(option.value);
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
          <Labeled label="Product name" required htmlFor="name">
            <Input
              id="name"
              required
              minLength={2}
              maxLength={200}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Stainless Steel Electric Kettle 1.8L"
            />
          </Labeled>
          <Labeled label={`Short description (${shortDescription.length}/300)`} htmlFor="shortDescription" hint="One or two lines, shown near the price.">
            <Textarea
              id="shortDescription"
              rows={2}
              maxLength={300}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />
          </Labeled>
          <Labeled label="Description" htmlFor="description" hint="The full description on the product page.">
            <Textarea
              id="description"
              rows={8}
              maxLength={10000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Labeled>
        </FormCard>

        <FormCard title="Photos" subtitle="The first photo is the main one, shown in lists and search results.">
          <ImageUploader images={images} onChange={setImages} />
        </FormCard>

        <FormCard title="Pricing, stock & variants" subtitle="Add options when the product comes in several sizes, colours or materials.">
          <VariantsEditor options={options} setOptions={setOptions} variants={variants} setVariants={setVariants} />
        </FormCard>

        <FormCard title="Highlights & specifications">
          <Labeled label="Highlights" htmlFor="highlights" hint="Key selling points, one per line (up to 10).">
            <Textarea
              id="highlights"
              rows={4}
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
              placeholder={"Boils 1.8 litres in 5 minutes\nAuto shut-off and boil-dry protection"}
            />
          </Labeled>
          <div>
            <span className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">Specifications</span>
            <div className="space-y-2">
              {specs.map((spec) => (
                <div key={spec.key} className="grid grid-cols-[1fr_1.5fr_auto] gap-2">
                  <Input
                    value={spec.label}
                    maxLength={100}
                    onChange={(e) => setSpecs((old) => old.map((s) => (s.key === spec.key ? { ...s, label: e.target.value } : s)))}
                    placeholder="e.g. Material"
                    aria-label="Specification name"
                  />
                  <Input
                    value={spec.value}
                    maxLength={500}
                    onChange={(e) => setSpecs((old) => old.map((s) => (s.key === spec.key ? { ...s, value: e.target.value } : s)))}
                    placeholder="e.g. Stainless steel"
                    aria-label="Specification value"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setSpecs((old) => old.filter((s) => s.key !== spec.key))}
                    aria-label="Remove specification"
                    className="text-red-600"
                  >
                    <TrashBinIcon className="size-4" />
                  </Button>
                </div>
              ))}
              {specs.length < 30 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSpecs((old) => [...old, { key: newKey(), label: "", value: "" }])}
                >
                  <PlusIcon className="size-4" />
                  Add specification
                </Button>
              )}
            </div>
          </div>
        </FormCard>

        <FormCard title="Search engines" subtitle="Optional. Leave empty to use the product name and short description.">
          <Labeled label={`Page title (${metaTitle.length}/70)`} htmlFor="metaTitle">
            <Input id="metaTitle" maxLength={70} value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
          </Labeled>
          <Labeled label={`Description (${metaDescription.length}/170)`} htmlFor="metaDescription">
            <Textarea
              id="metaDescription"
              rows={2}
              maxLength={170}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
            />
          </Labeled>
        </FormCard>
      </div>

      {/* ── Side column ── */}
      <div className="space-y-6">
        <FormCard title="Status">
          <Select
            value={status}
            onValueChange={(v) => v && setStatus(v as ProductStatus)}
            items={PRODUCT_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
          >
            <SelectTrigger aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRODUCT_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  <span>
                    {s.label}
                    <span className="block text-xs text-gray-500 dark:text-gray-400">{s.hint}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {status === "REJECTED" && (
            <Labeled label="Why is it rejected?" required htmlFor="rejectionReason" hint="The vendor sees this.">
              <Textarea
                id="rejectionReason"
                rows={3}
                maxLength={500}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </Labeled>
          )}
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">Featured</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400">Highlighted on the home page</span>
            </span>
            <Switch checked={isFeatured} onCheckedChange={(checked) => setIsFeatured(Boolean(checked))} />
          </label>
        </FormCard>

        <FormCard title="Organisation">
          <Labeled label="Vendor" required htmlFor="vendorId">
            {vendors.length === 0 ? (
              <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                No vendor yet. Every product belongs to a shop. Create the store&apos;s own shop to sell your products.
                <Button type="button" size="sm" className="mt-3 w-full" disabled={creatingVendor} onClick={createStoreVendor}>
                  {creatingVendor ? "Creating…" : "Create the store's shop"}
                </Button>
              </div>
            ) : (
              <SearchSelect id="vendorId" options={vendors} value={vendorId} onChange={setVendorId} placeholder="Choose a vendor" />
            )}
          </Labeled>
          <Labeled label="Category" required htmlFor="categoryId">
            {categoryOptions.length === 0 ? (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                No categories yet.{" "}
                <Link href="/categories" className="font-medium underline">
                  Add a category
                </Link>{" "}
                first.
              </p>
            ) : (
              <SearchSelect
                id="categoryId"
                options={categoryOptions}
                value={categoryId}
                onChange={setCategoryId}
                placeholder="Choose a category"
              />
            )}
          </Labeled>
          <Labeled label="Tags" htmlFor="tags" hint="Comma-separated. Helps search, e.g. kettle, electric, kitchen.">
            <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} />
          </Labeled>
          <Labeled label="Shipping weight (grams)" htmlFor="weightGrams">
            <Input
              id="weightGrams"
              type="number"
              min="0"
              step="1"
              value={weightGrams}
              onChange={(e) => setWeightGrams(e.target.value)}
              placeholder="Optional"
            />
          </Labeled>
        </FormCard>

        {product && (
          <FormCard title="Details">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <DetailStat label="Sold" value={product.soldCount} />
              <DetailStat label="Rating" value={product.reviewCount ? `${product.rating.toFixed(1)} (${product.reviewCount})` : "—"} />
              <DetailStat label="Created" value={formatDate(product.createdAt)} />
              <DetailStat label="Updated" value={formatDate(product.updatedAt)} />
              <div className="col-span-2">
                <dt className="text-xs text-gray-500 dark:text-gray-400">Link</dt>
                <dd className="truncate font-medium text-gray-800 dark:text-white/90">/{product.slug}</dd>
              </div>
            </dl>
          </FormCard>
        )}

        <div className="sticky bottom-4 z-10 flex gap-3 rounded-2xl border border-gray-200 bg-white/90 p-3 shadow-theme-lg backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
          <Button render={<Link href="/products" />} nativeButton={false} variant="outline" className="flex-1">
            Cancel
          </Button>
          <Button type="submit" disabled={saving} className="flex-1">
            {saving ? "Saving…" : editing ? "Save changes" : "Create product"}
          </Button>
        </div>
      </div>
    </form>
  );
}
