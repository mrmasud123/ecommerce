import type { AdminBanner } from "@ecommerce/types";
import type { Metadata } from "next";
import BannerList from "@/components/banners/banner-list";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { site } from "@/config/site";
import { adminApiGet } from "@/lib/api";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Hero Slides | ${site.name} Admin` };

export default async function BannersPage() {
  await requireAdmin();
  // Every hero slide, hidden and scheduled ones too, in the store's order
  const banners = await adminApiGet<AdminBanner[]>("/admin/banners?placement=HERO_SLIDER").catch(() => null);

  return (
    <div>
      <PageBreadcrumb pageTitle="Hero Slides" />
      <BannerList banners={banners} />
    </div>
  );
}
