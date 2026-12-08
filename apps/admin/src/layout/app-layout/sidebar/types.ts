import React from "react";

export type MenuType = "main" | "support" | "others";

export interface SubItem {
  key: string;
  // Shown before the label, e.g. <PlusIcon className="size-5" />
  icon?: React.ReactNode;
  // false hides it from the sidebar (the page itself still exists)
  show: boolean;
  path: string;
  pro?: boolean;
  new?: boolean;
  target?: string;
}

export interface NavItem {
  key: string;
  // false hides it, with all its sub-items, from the sidebar (the pages still exist)
  show: boolean;
  icon: React.ReactNode;
  path?: string;
  new?: boolean;
  target?: string;
  subItems?: SubItem[];
}
