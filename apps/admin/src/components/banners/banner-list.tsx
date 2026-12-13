"use client";

import type { AdminBanner, BannerInput } from "@ecommerce/types";
import { useState, useTransition } from "react";
import { deleteBannerAction, updateBannersAction } from "@/app/actions/banners";
import ConfirmDialog from "@/components/common/confirm-dialog";
import { MessageBanner } from "@/components/common/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/i18n/navigation";
import { ArrowDownIcon, ArrowUpIcon, FileImageIcon, PencilIcon, PlusIcon, TrashBinIcon } from "@/icons";
import { formatDate } from "@/lib/format";
import { cn } from "@/utils";
import { bannerStatus, bannerToInput, STATUS_BADGE } from "./banner-input";

// The home page hero slides, in the order the store shows them.
// There are only a handful, so they're a simple list rather than a table.
export default function BannerList({ banners }: { banners: AdminBanner[] | null }) {
  const [working, startWork] = useTransition();
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string }>();
  const [deleting, setDeleting] = useState<AdminBanner | null>(null);
  const all = banners ?? [];
  const liveCount = all.filter((b) => bannerStatus(b) === "live").length;

  function run(task: () => Promise<{ error?: string }>, success: string) {
    setMessage(undefined);
    startWork(async () => {
      const result = await task();
      setMessage(result.error ? { type: "error", text: result.error } : { type: "success", text: success });
    });
  }

  const update = (b: AdminBanner, changes: Partial<BannerInput>, success: string) =>
    run(() => updateBannersAction([{ id: b.id, input: bannerToInput(b, changes) }]), success);

  // Number every slide 1..n in the new order, and save the ones whose number changed
  function move(index: number, by: -1 | 1) {
    const order = [...all];
    const [moved] = order.splice(index, 1);
    order.splice(index + by, 0, moved);
    const updates = order
      .map((b, i) => ({ b, sortOrder: i + 1 }))
      .filter(({ b, sortOrder }) => b.sortOrder !== sortOrder)
      .map(({ b, sortOrder }) => ({ id: b.id, input: bannerToInput(b, { sortOrder }) }));
    run(() => updateBannersAction(updates), "Order saved.");
  }

  const name = (b: AdminBanner) => b.title ?? b.eyebrow ?? "Untitled slide";

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:px-6 dark:border-gray-800">
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-white/90">Home page slider</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {liveCount === 0
              ? "No slide is live, so the store hides the slider."
              : `${liveCount} of ${all.length} showing now. Changes reach the store within a minute.`}
          </p>
        </div>
        <Button render={<Link href="/banners/new" />} nativeButton={false} className="sm:ms-auto">
          <PlusIcon className="size-4" />
          Add slide
        </Button>
      </div>

      <MessageBanner message={message} />

      {!banners ? (
        <p className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
          Couldn&apos;t load the slides. Make sure the API is running, then reload the page.
        </p>
      ) : all.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
          No slides yet.{" "}
          <Link href="/banners/new" className="font-medium text-brand-500 hover:underline">
            Add the first one
          </Link>
        </p>
      ) : (
        <ul className={cn("divide-y divide-gray-100 transition-opacity dark:divide-gray-800", working && "pointer-events-none opacity-60")}>
          {all.map((b, i) => {
            const status = STATUS_BADGE[bannerStatus(b)];
            return (
              <li key={b.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-6">
                <div className="flex shrink-0 flex-row gap-1 sm:flex-col">
                  <Button variant="ghost" size="icon-xs" aria-label={`Move ${name(b)} up`} disabled={working || i === 0} onClick={() => move(i, -1)}>
                    <ArrowUpIcon className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Move ${name(b)} down`}
                    disabled={working || i === all.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDownIcon className="size-4" />
                  </Button>
                </div>

                <Link
                  href={`/banners/${b.id}`}
                  className="flex aspect-[16/6] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 sm:w-48 dark:border-gray-800 dark:bg-white/5"
                >
                  {b.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.imageUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <FileImageIcon className="size-6 text-gray-400" />
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/banners/${b.id}`} className="truncate font-medium text-gray-800 hover:text-brand-500 dark:text-white/90">
                      {name(b)}
                    </Link>
                    <Badge variant="light" color={status.color} size="sm">
                      {status.label}
                    </Badge>
                  </div>
                  {b.eyebrow && b.title && <p className="truncate text-xs tracking-wide text-gray-500 uppercase dark:text-gray-400">{b.eyebrow}</p>}
                  <p className="mt-1 truncate text-sm text-gray-500 dark:text-gray-400">
                    {b.ctaLabel && b.ctaUrl ? (
                      <>
                        Button “{b.ctaLabel}” → <span className="text-gray-700 dark:text-gray-300">{b.ctaUrl}</span>
                      </>
                    ) : (
                      "No button"
                    )}
                  </p>
                  {(b.startsAt || b.endsAt) && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {b.startsAt ? `From ${formatDate(b.startsAt)}` : "Now"} {b.endsAt ? `until ${formatDate(b.endsAt)}` : "with no end"}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Switch
                    checked={b.isActive}
                    disabled={working}
                    onCheckedChange={(checked) => update(b, { isActive: Boolean(checked) }, `“${name(b)}” is now ${checked ? "shown" : "hidden"}.`)}
                    aria-label={`Show ${name(b)} on the store`}
                  />
                  <Button render={<Link href={`/banners/${b.id}`} />} nativeButton={false} variant="ghost" size="icon-xs" aria-label={`Edit ${name(b)}`}>
                    <PencilIcon className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon-xs" aria-label={`Delete ${name(b)}`} disabled={working} onClick={() => setDeleting(b)} className="text-red-600">
                    <TrashBinIcon className="size-4" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete “${deleting ? name(deleting) : ""}”?`}
        description="This can't be undone. To take it off the home page for now, switch it off instead."
        confirmLabel="Delete"
        destructive
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          const b = deleting!;
          setDeleting(null);
          run(() => deleteBannerAction(b.id), `“${name(b)}” deleted.`);
        }}
      />
    </div>
  );
}
