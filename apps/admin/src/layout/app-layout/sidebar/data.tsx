import {
  ArrowLeftRightIcon,
  BanknoteUndoIcon,
  BarChartIcon,
  BoxIcon,
  BoxTappedIcon,
  CalendarIcon,
  CartIcon,
  DollarIcon,
  FileImageIcon,
  FolderIcon,
  GearIcon,
  GroupIcon,
  InboxIcon,
  LayoutGridIcon,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PluginIcon,
  PlusIcon,
  StarIcon,
  SystemIcon,
  TableIcon,
  TicketIcon,
  TruckDeliveryIcon,
  UserCircleIcon,
  UserDollarIcon,
  UserIcon,
  UsersIcon,
} from "@/icons";
import type { NavItem } from "./types";

// show: true / false decides whether each menu (and sub-menu) appears in the sidebar.
// A menu whose sub-items are all hidden is hidden too, and so is a group with nothing visible.
// Each key is also the label's translation key: sidebar.items.<key> in src/messages/en.json.
export const navItems: NavItem[] = [
  // ── Store ──
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "storeDashboard",
    show: true,
    path: "/",
  },
  {
    icon: <CartIcon className="size-6" />,
    key: "orders",
    show: true,
    subItems: [
      { key: "allOrders", icon: <ListIcon className="size-5" />, show: true, path: "/orders" },
      { key: "returns", icon: <ArrowLeftRightIcon className="size-5" />, show: true, path: "/orders/returns" },
    ],
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "catalog",
    show: true,
    subItems: [
      { key: "products", icon: <BoxTappedIcon className="size-5" />, show: true, path: "/products" },
      { key: "addProduct", icon: <PlusIcon className="size-5" />, show: true, path: "/products/new" },
      { key: "categories", icon: <FolderIcon className="size-5" />, show: true, path: "/categories" },
    ],
  },
  {
    icon: <UsersIcon className="size-6" />,
    key: "customers",
    show: true,
    subItems: [
      { key: "allCustomers", icon: <UserIcon className="size-5" />, show: true, path: "/customers" },
      { key: "addCustomer", icon: <PlusIcon className="size-5" />, show: true, path: "/customers/new" },
    ],
  },
  {
    icon: <UserDollarIcon className="size-6" />,
    key: "vendors",
    show: true,
    subItems: [
      { key: "allVendors", icon: <GroupIcon className="size-5" />, show: true, path: "/vendors" },
      { key: "vendorRequests", icon: <InboxIcon className="size-5" />, show: true, path: "/vendors/requests" },
      { key: "payouts", icon: <BanknoteUndoIcon className="size-5" />, show: true, path: "/vendors/payouts" },
    ],
  },
  {
    icon: <FileImageIcon className="size-6" />,
    key: "heroSlides",
    show: true,
    path: "/banners",
  },
  {
    icon: <StarIcon className="size-6" />,
    key: "reviews",
    show: true,
    path: "/reviews",
  },
  {
    icon: <TicketIcon className="size-6" />,
    key: "coupons",
    show: true,
    path: "/coupons",
  },
  {
    icon: <BarChartIcon className="size-6" />,
    key: "reports",
    show: true,
    path: "/reports",
  },
  {
    icon: <GearIcon className="size-6" />,
    key: "settings",
    show: true,
    subItems: [
      { key: "generalSettings", icon: <SystemIcon className="size-5" />, show: true, path: "/settings" },
      { key: "deliverySettings", icon: <TruckDeliveryIcon className="size-5" />, show: true, path: "/settings/delivery" },
      { key: "paymentSettings", icon: <DollarIcon className="size-5" />, show: true, path: "/settings/payments" },
    ],
  },

  // ── Template demo pages (hidden) ──
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    show: false,
    // subItems: [{ key: "ecommerceHome", show: false, path: "/" }],
    path: '/'
  },
  {
    icon: <CalendarIcon className="size-6" />,
    key: "calendar",
    show: false,
    path: "/calendar",
  },
  {
    icon: <UserCircleIcon className="size-6" />,
    key: "userProfile",
    show: false,
    path: "/profile",
  },
  {
    key: "forms",
    show: false,
    icon: <ListIcon className="size-6" />,
    subItems: [{ key: "formElements", show: false, path: "/form-elements", pro: false }],
  },
  {
    key: "tables",
    show: false,
    icon: <TableIcon className="size-6" />,
    subItems: [{ key: "basicTables", show: false, path: "/basic-tables", pro: false }],
  },
  {
    key: "pages",
    show: false,
    icon: <PageIcon className="size-6" />,
    subItems: [
      { key: "blankPage", show: false, path: "/blank" },
      { key: "error404", show: false, path: "/error-404" },
    ],
  },
];

export const othersItems: NavItem[] = [
  {
    icon: <PieChartIcon className="size-6" />,
    key: "charts",
    show: false,
    subItems: [
      { key: "lineChart", show: false, path: "/line-chart", pro: false },
      { key: "barChart", show: false, path: "/bar-chart", pro: false },
    ],
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "uiElements",
    show: false,
    subItems: [
      { key: "alerts", show: false, path: "/alerts" },
      { key: "avatar", show: false, path: "/avatars" },
      { key: "badge", show: false, path: "/badge" },
      { key: "buttons", show: false, path: "/buttons" },
      { key: "images", show: false, path: "/images" },
      { key: "videos", show: false, path: "/videos" },
    ],
  },
  {
    icon: <PluginIcon className="size-6" />,
    key: "authentication",
    show: false,
    subItems: [
      { key: "signIn", show: false, path: "/signin", pro: false },
    ],
  },
];

export const supportItems: NavItem[] = [];
