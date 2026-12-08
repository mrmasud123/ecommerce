"use client";

import { useState } from "react";
import { divisions, divisionNames } from "@/lib/bd-locations";
import Select from "@/components/Select";

const TABS = ["Personal Info", "Address"] as const;

const inputClass =
  "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-ink disabled:bg-gray-50 disabled:text-gray-500";

function Label({ children }: { children: React.ReactNode }) {
  return <span className="mb-1.5 block text-xs font-medium text-gray-500">{children}</span>;
}

// TODO(phase 2): save profile and address through the API (PATCH /api/users/me).
export default function ProfileForm({ user }: { user: { name: string; email: string } }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Personal Info");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-light text-2xl font-bold text-brand-dark">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{user.name}</p>
          <p className="truncate text-sm text-gray-500">{user.email}</p>
        </div>
      </div>

      <div className="mt-6 flex gap-2 border-b border-gray-100">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative px-3 pb-3 text-sm font-medium transition-colors ${tab === t ? "text-ink" : "text-gray-400 hover:text-ink"}`}
          >
            {t}
            {tab === t && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand" />}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "Personal Info" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <Label>Full name</Label>
              <input defaultValue={user.name} className={inputClass} disabled />
            </label>
            <label>
              <Label>Email address</Label>
              <input type="email" defaultValue={user.email} className={inputClass} disabled />
            </label>
            <label>
              <Label>Mobile number</Label>
              <input type="tel" placeholder="01XXXXXXXXX" className={inputClass} disabled />
            </label>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <Label>Division</Label>
              <Select
                value={division}
                onChange={(v) => {
                  setDivision(v);
                  setDistrict("");
                }}
                placeholder="Select division"
                options={divisionNames.map((d) => ({ value: d, label: d }))}
              />
            </label>
            <label>
              <Label>District</Label>
              <Select
                value={district}
                onChange={setDistrict}
                disabled={!division}
                placeholder={division ? "Select district" : "Select division first"}
                options={(divisions[division] ?? []).map((d) => ({ value: d, label: d }))}
              />
            </label>
            <label>
              <Label>Area / Thana</Label>
              <input placeholder="e.g. Mirpur" className={inputClass} />
            </label>
            <label className="sm:col-span-2">
              <Label>Full address</Label>
              <input placeholder="House, road, area" className={inputClass} />
            </label>
          </div>
        )}
        <p className="mt-6 rounded-lg bg-amber-50 px-4 py-3 text-xs text-amber-700">
          Editing your profile and saving an address is coming soon.
        </p>
      </div>
    </div>
  );
}
