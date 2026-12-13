// Customers: user accounts with the CUSTOMER role, as the admin panel sees them.

export type CustomerStatus = 'ACTIVE' | 'BLOCKED';

// A customer in the admin table (GET /api/admin/customers).
export type AdminCustomer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  status: CustomerStatus;
  emailVerified: boolean;
  orderCount: number; // every order, cancelled ones too
  totalSpent: number; // BDT, orders that weren't cancelled or returned
  lastOrderAt?: string; // ISO date
  lastLoginAt?: string; // ISO date
  createdAt: string; // ISO date
  updatedAt: string; // ISO date
};

export type CustomerAddress = {
  id: string;
  label?: string; // "Home", "Office"
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  area: string;
  city: string;
  district: string;
  division?: string;
  postalCode?: string;
  isDefault: boolean;
};

// One of the customer's latest orders, on the customer page
export type CustomerOrderSummary = {
  id: string;
  orderNumber: string;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURNED';
  paymentStatus: 'UNPAID' | 'PAID' | 'PARTIALLY_REFUNDED' | 'REFUNDED' | 'FAILED';
  grandTotal: number;
  itemCount: number;
  createdAt: string;
};

// Everything about one customer (GET /api/admin/customers/:id): the edit page.
export type AdminCustomerDetail = AdminCustomer & {
  dateOfBirth?: string; // YYYY-MM-DD
  bio?: string;
  hasPassword: boolean; // false for accounts that only sign in with Google / Facebook
  walletBalance: number;
  rewardPoints: number;
  reviewCount: number;
  addresses: CustomerAddress[];
  recentOrders: CustomerOrderSummary[]; // the latest 10
};

// Body of POST /api/admin/customers and PATCH /api/admin/customers/:id.
export type CustomerInput = {
  name: string;
  email: string;
  phone?: string | null; // empty or null clears it
  // Required when adding a customer; when editing, set only to change it
  password?: string;
  status?: CustomerStatus;
  dateOfBirth?: string | null; // YYYY-MM-DD
  bio?: string | null;
};

export type CustomerStatusInput = { status: CustomerStatus };

// Columns GET /api/admin/customers can sort by (?sort=…&order=asc|desc)
export type AdminCustomerSort = 'name' | 'email' | 'orderCount' | 'lastLoginAt' | 'createdAt';

// GET /api/admin/customers/counts: customers in each status, and in all
export type CustomerStatusCounts = Record<CustomerStatus | 'ALL', number>;
