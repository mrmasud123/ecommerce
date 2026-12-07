// Bangladeshi Taka with local digit grouping: 125000 → "৳1,25,000"
const bdt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatBDT(amount: number): string {
  return `৳${bdt.format(Math.round(amount))}`;
}

// Whole-number discount percentage, or null when there's no real discount.
export function discountPercent(price: number, regularPrice?: number): number | null {
  if (!regularPrice || regularPrice <= price) return null;
  return Math.round(((regularPrice - price) / regularPrice) * 100);
}

// Bangladeshi mobile numbers: 01XXXXXXXXX, optionally with +88 / 88 in front.
export function isValidBdPhone(value: string): boolean {
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(value.replace(/[\s-]/g, ""));
}
