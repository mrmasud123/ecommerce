import { NavItem } from "./types";

// True when `pathname` is `path` itself or a page nested under it
// (e.g. "/products/new" and "/products/12" are under "/products").
const isUnder = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

// The sub-item path of `nav` that best matches `pathname`: the longest one it
// falls under. "/products/new" picks "Add Product" over "Products", while
// "/products/12" (edit page) falls back to "Products".
export const activeSubPath = (nav: NavItem, pathname: string): string | null => {
  let best: string | null = null;
  for (const sub of nav.subItems ?? []) {
    if (isUnder(pathname, sub.path) && (!best || sub.path.length > best.length)) {
      best = sub.path;
    }
  }
  return best;
};
