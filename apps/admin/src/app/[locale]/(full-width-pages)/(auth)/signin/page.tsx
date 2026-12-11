import SignIn from "@/components/others/auth/sign-in";
import { site } from "@/config/site";
import { getCurrentAdmin } from "@/lib/session";
import { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: `Sign in | ${site.name} Admin`,
  description: `Sign in to the ${site.name} admin panel.`,
};

export default async function SignInPage() {
  // Already signed in (with a token the API still accepts): go straight to the dashboard.
  if (await getCurrentAdmin()) redirect("/");
  return <SignIn />;
}
