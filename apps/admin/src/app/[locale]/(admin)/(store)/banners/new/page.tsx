import type { Metadata } from "next";
import BannerForm from "@/components/banners/banner-form";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: `Add Hero Slide | ${site.name} Admin` };

export default async function NewBannerPage() {
  await requireAdmin();
  return (
    <div>
      <PageBreadcrumb pageTitle="Add Hero Slide" />
      <BannerForm />
    </div>
  );
}
