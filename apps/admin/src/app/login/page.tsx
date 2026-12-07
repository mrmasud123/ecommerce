import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import LoginForm from "@/components/LoginForm";
import { getCurrentAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Log in · Admin Panel",
};

export default async function LoginPage() {
  // Already logged in as an admin → straight to the dashboard.
  if (await getCurrentAdmin()) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white">
            <ShieldCheck size={22} className="text-brand" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold">Admin Panel</h1>
          <p className="mt-1 text-sm text-muted">Log in with an admin account to continue.</p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Only accounts with admin access can log in here.
        </p>
      </div>
    </main>
  );
}
