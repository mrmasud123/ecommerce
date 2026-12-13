import type { AdminBanner } from "@ecommerce/types";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BannerForm from "@/components/banners/banner-form";
import { bannerStatus, STATUS_BADGE } from "@/components/banners/banner-input";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { Badge } from "@/components/ui/badge";
import { site } from "@/config/site";
import { API_URL } from "@/lib/auth-config";
import { authHeader, requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Edit Hero Slide | ${site.name} Admin` };

export default async function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;

  const res = await fetch(`${API_URL}/admin/banners/${encodeURIComponent(id)}`, {
    headers: await authHeader(),
    cache: "no-store",
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Couldn't load the slide (${res.status})`);
  const banner = (await res.json()) as AdminBanner;
  const status = STATUS_BADGE[bannerStatus(banner)];

  return (
    <div>
      <PageBreadcrumb pageTitle="Edit Hero Slide" />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">{banner.title ?? banner.eyebrow ?? "Untitled slide"}</h2>
        <Badge variant="light" color={status.color} size="sm">
          {status.label}
        </Badge>
      </div>
      {/* key: start the form fresh after a save brings new data */}
      <BannerForm key={banner.updatedAt} banner={banner} />
    </div>
  );
}
