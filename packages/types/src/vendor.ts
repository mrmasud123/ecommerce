export type VendorStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

// A vendor as GET /api/vendors returns it (admin only).
export type VendorSummary = {
  id: string;
  shopName: string;
  slug: string;
  status: VendorStatus;
};
