"use client";

import { site } from "@/config/site";
import BrandLogo from "@/components/common/brand-logo";
import SignInFormFields from "./form";
import SignInHeader from "./header";

// Admin sign-in: email + password only. Admin accounts are created with the seeder or
// `npm run make-admin` in apps/api, so there is no sign-up or social login here.
export default function SignIn() {
  return (
    <div className="flex w-full flex-1 flex-col px-6 py-10 sm:px-10 lg:w-1/2">
      <BrandLogo className="lg:hidden" />

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        <SignInHeader />
        <SignInFormFields />
      </div>

      <p className="text-center text-xs text-gray-400 dark:text-gray-500">
        © {new Date().getFullYear()} {site.name} · Authorised staff only
      </p>
    </div>
  );
}
