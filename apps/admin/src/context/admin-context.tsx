"use client";

import type { PublicUser } from "@ecommerce/types";
import { createContext, useContext } from "react";

// The logged-in admin, for client components inside the admin layout (e.g. the header menu).
const AdminContext = createContext<PublicUser | null>(null);

export function AdminProvider({ admin, children }: { admin: PublicUser; children: React.ReactNode }) {
  return <AdminContext.Provider value={admin}>{children}</AdminContext.Provider>;
}

export function useAdmin(): PublicUser {
  const admin = useContext(AdminContext);
  if (!admin) throw new Error("useAdmin() must be used inside <AdminProvider>");
  return admin;
}
