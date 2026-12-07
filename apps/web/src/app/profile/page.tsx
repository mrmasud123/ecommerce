import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccountLayout from "@/components/account/AccountLayout";
import ProfileForm from "@/components/account/ProfileForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AccountLayout title="Profile" subtitle="Your personal information and delivery address.">
      <ProfileForm user={{ name: user.name, email: user.email }} />
    </AccountLayout>
  );
}
