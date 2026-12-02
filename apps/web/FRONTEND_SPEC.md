# Storefront Frontend Spec

Reference spec for the customer-facing storefront in `ecommerce-next`. Use it when building the
backend API (NestJS) and the admin panel, so the data shapes, routes and UI conventions line up.

> Status: the UI is built, but **all data is mock data** from `src/lib/data.ts` and `src/lib/orders.ts`.
> Nothing calls an API yet. Section 7 lists what the backend has to provide to replace the mocks.

---

## 1. Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16.2 (App Router, `src/app`), React 19.2, TypeScript (strict) |
| Styling | Tailwind CSS v4 (CSS-first config in `src/app/globals.css`, no `tailwind.config`) |
| UI primitives | shadcn/ui, style `base-nova`, built on `@base-ui/react`; `cva` + `clsx` + `tailwind-merge` (`cn()` in `src/lib/utils.ts`) |
| Icons | `lucide-react` (no brand icons; social glyphs are text/inline SVG) |
| Animation | `framer-motion` (most components), `motion` (demo page only), `tw-animate-css` |
| Images | `next/image`; remote host allowed: `images.unsplash.com` (`next.config.ts`) |
| Path alias | `@/*` → `src/*` |
| Server | Custom `server.js` (Node `http` + Next request handler), port from `PORT`, default 3000 |
| Theme | Light only (dark mode disabled) |

Note: this Next.js version has breaking changes from older releases. Check `node_modules/next/dist/docs/` before using framework APIs.

---

## 2. Design system

### 2.1 Colors (defined in `:root`, exposed as Tailwind colors via `@theme inline`)

| Tailwind name | CSS var | Value | Use |
|---|---|---|---|
| `brand` | `--color-primary` | `#159457` | Primary green: CTAs, active states, links |
| `brand-dark` | `--color-primary-dark` | `#0e7a45` | Hover for brand buttons |
| `brand-light` | `--color-primary-light` | `#e7f6ee` | Soft backgrounds, icon tiles |
| `secondary` | `--color-secondary` | `#ff6b35` | Wishlist count badge, wishlisted heart |
| `accent` | `--color-accent` | `#ffb020` | Star ratings, highlight text |
| `ink` | `--color-ink` | `#16302a` | Main text, dark buttons, dark sections (top bar, footer) |
| `muted` | `--color-muted` | `#6b7d78` | Secondary text |
| `line` | `--color-line` | `#e6ece9` | Borders, dividers |
| `surface` | `--color-surface` | `#ffffff` | Cards, header |
| `sale` | `--color-sale` | `#e6432b` | Sale badges, discount chips |

The shadcn tokens (`background`, `foreground`, `primary`, `muted`, `border`, `ring`, `radius` = `0.625rem`, and so on)
also exist and are used by `src/components/ui/*`. **Watch out:** in Tailwind, `bg-primary` is the shadcn token
(near-black), not the green brand color. Use `bg-brand` for green.

Several newer screens use raw Tailwind grays (`gray-50/100/200/400/500`) and status colors
(`emerald`, `sky`, `amber`, `rose`) next to the tokens above.

### 2.2 Typography
- Body font: **Urbanist** (variable 100–900, loaded with `@font-face` in `globals.css`). Geist is also loaded in `layout.tsx` as `--font-sans`.
- Heading style: `font-extrabold text-ink`. Page H1 is `text-2xl sm:text-3xl`, section H2 is `text-lg sm:text-2xl`.
- Small UI text is often `text-[10px]`–`text-[13px]`.

### 2.3 Shape, spacing, layout
- Page container: `.container-x`, max-width 1320px, 1rem side padding (1.5rem from 768px).
- Radius: cards `rounded-2xl`, buttons and inputs are mostly pills (`rounded-full`), form inputs on account and contact pages are `rounded-xl`.
- Breakpoints: Tailwind defaults. The mobile layout is below `md` (768px). The shop filter sidebar shows from `lg`.
- Utility classes: `.no-scrollbar`, `.snap-row` / `.snap-item` (horizontal scroll snapping).

### 2.4 Motion
- `Reveal` (`src/components/Reveal.tsx`): fade + slide in on scroll (`direction`: up/down/left/right/none, `delay`, `duration`, `amount`, `once`). Respects reduced motion.
- `RevealStagger` / `RevealItem`: staggered entry for lists.
- Shared-layout underlines (`layoutId`) for nav links, tabs, color/size pickers and gallery thumbnails.
- CSS keyframes: `animate-float-a/b/c`, `animate-blob-pulse`, `animate-fade-slide`, all turned off under `prefers-reduced-motion`.

### 2.5 Status color convention (orders)
| Status | Classes |
|---|---|
| Processing | `bg-amber-50 text-amber-600` |
| Shipped | `bg-sky-50 text-sky-600` |
| Delivered | `bg-emerald-50 text-emerald-600` |
| Cancelled | `bg-rose-50 text-rose-500` |

---

## 3. Global layout

Each page composes its own chrome (there is no shared route-group layout):

```
<Header />            sticky
<main> ...page... </main>
<Newsletter />        most pages
<Footer />
<MobileBottomNav />   below md only
```

`src/app/layout.tsx` only sets `<html>`/`<body>`, fonts and site metadata
(title "Sellzy - Multipurpose eCommerce").

### Header (`components/Header.tsx`, client)
- **Top bar** (`md+`, dark `ink`): promo text ("Fashion Category 25% OFF Today"), language and currency labels (English / USD, not working yet), support phone.
- **Main row:** hamburger (mobile), logo ("M" circle + "COMMERCE") linking to `/`, search input (`md+`, not wired up), Log in / Sign Up → `/login`, wishlist icon with count badge (hard-coded 3), cart icon → `/cart` with count badge (hard-coded 1).
- **Nav row** (`md+`): Home `/`, About Us `/about-us`, Shop `/shop`, Blog `/blog`, Contact `/contact`. `NavLink` marks the active route with an animated brand underline. Support phone on the right.
- **Mobile drawer:** slides in from the left with the same links.

### Footer (`components/Footer.tsx`)
Dark `ink` background. Columns: brand blurb, social buttons, app-store labels; About links; My Account (`/my-account`, others `#`); Categories; Contact (address, phone, email). Bottom row has the copyright.

### MobileBottomNav
Home, My Order, Wishlist, Account. All links currently go to `#`.

### Newsletter
Email input and Subscribe button. Not connected to anything yet.

---

## 4. Routes and pages

| Route | File | Rendering | Purpose |
|---|---|---|---|
| `/` | `app/page.tsx` | Server page with client sections | Home |
| `/shop` | `app/shop/page.tsx` → `ShopClient` | Client-side filtering | Product listing |
| `/shop/product-details` | `app/shop/product-details/page.tsx` | Server page with client parts | Product detail (one static product) |
| `/cart` | `app/cart/page.tsx` | Client parts | Cart and order summary |
| `/login`, `/signup` | `AuthCard` | Client | Auth (one card, two modes) |
| `/my-account` | `app/my-account/page.tsx` | Server | Account dashboard |
| `/my-account/orders` | `app/my-account/orders/page.tsx` | Client | Order history |
| `/profile` | `app/profile/page.tsx` | Client | Profile settings |
| `/about-us` | `app/about-us/page.tsx` | Server | About page |
| `/blog` | `app/blog/page.tsx` | Server | Blog list |
| `/contact` | `app/contact/page.tsx` | Server | Contact form and info |
| `/demo` | `app/demo/page.tsx` | Client | "Add to basket" animation experiment (not part of the store) |

**Linked but not built yet:** `/wishlist`, `/my-account/addresses`, `/my-account/payments`,
a product page per product (for example `/shop/[slug]`), category pages, blog post pages, checkout.

### 4.1 Home `/`
Sections in order, each wrapped in `Reveal`:
1. **HeroSlider**: 4 slides that change every 5s, with prev/next arrows and dots. Each slide has an eyebrow, badge, title, subtitle, CTA, gradient background and icon.
2. **FeatureStrip**: 4 features (Free Shipping, 24x7 Support, 30 Days Return, Secure Payment).
3. **ProductRail** "Daily Discount You'll Love" (draggable).
4. **ProductRail** "Best Selling Products".
5. **CategoryRail**: "Shop by Category" with 14 categories (icon + name). Horizontal scroll on mobile, grid from `sm`.
6. **PromoBanners**: 3 gradient promo cards with an optional tag and a "Shop Now" button.
7. **ProductRail** "Top Rated".
8. **HotDeals**: dark section with a 72h countdown (days/hours/min/sec) and a horizontal row of `ProductCard`s.
9. **ProductRail** "Newly Launched Products".
10. **PromoBanners** (again).
11. **BlogSection**: 4 latest posts (category chip, date, comment count, title, "Read More").

**ProductRail** (`components/ProductRail.tsx`): title, subtitle, "View All" link (default `/shop`), left/right scroll buttons.
With `draggable`, the user can drag it sideways with the mouse and a progress bar shows the scroll position. The rail only takes over the pointer after 4px of movement, so a plain click still reaches the links inside a card.

**ProductCard** (home version, `components/ProductCard.tsx`): thumbnail (links to the product page), badge
(Sale = `sale`, New = `brand`, Out of Stock = `ink/60`), on-hover buttons for wishlist, compare and quick view (links to the product page), optional delivery
line, shop name, name (links to the product page), rating and review count, price and struck-through old price, then an "Add to Cart" button, or "Notify Me" (disabled) when out of stock.

### 4.2 Shop `/shop` (`components/shop/ShopClient.tsx`)
- Breadcrumb, H1 "All Products", "N products found".
- **Category chips** row. Clicking one currently fills the search box with the category name.
- **Toolbar:** search by name, a "Filters" button (opens a drawer below `lg`), sort select, grid/list toggle.
- **Sort options:** `featured` (default), `price-asc`, `price-desc`, `rating`.
- **FilterSidebar** (sticky from `lg`, drawer on mobile):
  - Store: multi-select from the distinct `product.shop` values
  - Max price: range slider from 0 to `ceil(max(price, 100))`
  - Minimum rating: 4 / 3 / 2 / 1 stars (click again to clear)
  - In stock only (checkbox; treats `badge === "Out of Stock"` as out of stock)
  - "Clear all" link
- **Active filter chips**, each removable.
- **Results:** grid (2 → 3 → 4 columns) or list. Empty state has a "Clear filters" button.
- **Pagination:** `PAGE_SIZE = 12`. Prev/next and numbered pages. Any filter, search or sort change resets to page 1.
- Shop **ProductCard** (`components/shop/ProductCard.tsx`): grid and list variants, badge plus discount chip, a hover tray (wishlist, quick view → product page, add to cart or notify me), 5-star rating row.

All filtering, sorting and paging currently happens in the browser on the full list. With a backend this
should move into API query parameters (section 7).

### 4.3 Product details `/shop/product-details`
- Breadcrumb.
- **ProductGallery**: vertical thumbnail strip (horizontal on mobile), main image with animated switching, badges, zoom icon (just decoration for now).
- **ProductInfo**: name, wishlist toggle, shop, rating and review count, price, old price, discount chip,
  **color** picker (swatches), **size** picker plus a "Size Guide" link, **quantity** stepper (min 1),
  "Buy Now", "Add to Cart" (shows "Added to Cart" for 1.8s), Share, Compare,
  info box (free shipping and delivery estimate, SKU, categories).
- FeatureStrip.
- **ProductTabs**:
  - *Description*: paragraphs plus bullet list
  - *Additional Info*: key/value table
  - *Reviews*: average rating, star breakdown bars (percentages), "Write a Review", review cards (initials avatar, name, verified purchase, rating, text, thanks/dislike counts)
- **Related Products** rail.

### 4.4 Cart `/cart`
- Two columns from `lg`: cart table, then a sticky `OrderSummary` at 360px.
- **CartTable** (`components/Table.tsx`): header "Cart (N item)" and "Remove All". Each row has an image, name, edit icon, color/size,
  available stock, rating, unit price and old price, a quantity stepper (between 1 and the available stock), line total, and wishlist/remove buttons. There is an empty state.
- **OrderSummary**: free-shipping progress ("Spend $X more", threshold $60), coupon input with an Apply button,
  subtotal, VAT line, total, a terms checkbox that must be ticked to enable "Proceed to checkout", and "Continue shopping".
- ⚠️ Known issues: the table uses its own local item shape and Unsplash images instead of `CartItem`. `OrderSummary`
  uses hard-coded props (subtotal 20, VAT 40%). The breadcrumb says "Product Details". The summary uses teal/blue/amber colors instead of brand tokens.

### 4.5 Auth `/login`, `/signup` (`components/auth/AuthCard.tsx`)
- Split screen: on the left (`lg+`) a dark brand panel (`AuthVisual`) with floating category chips. On the right, the form.
- Pill-shaped tab switch between Log in and Sign up. It also updates the URL (`/login` ↔ `/signup`).
- **Login:** email, password (show/hide), Remember me, Forgot password link (`#`), submit.
- **Signup:** full name, email, password, accept Terms/Privacy checkbox, submit.
- Social login buttons: Google and Facebook (not working yet).
- No submission handling or validation yet.

### 4.6 Account area (`components/account/AccountLayout.tsx`)
Shared shell: Header, gray background, breadcrumb, title and subtitle, a sidebar (`AccountSidebar`) and the content.
The content is wrapped in `Reveal`. There's no Newsletter on these pages.

**Sidebar links:** Dashboard `/my-account`, Profile `/profile`, Orders `/my-account/orders`, Wishlist `/wishlist`,
Addresses `/my-account/addresses`, Payment methods `/my-account/payments`, and Log out (button). The active link is dark `ink` with a green icon.

- **Dashboard** `/my-account`: 4 stat tiles (Total orders, Wishlist items, Reward points, Wallet balance),
  a Recent orders table (order, date, status, total) with "View all", and a Recently viewed grid.
- **Orders** `/my-account/orders`: status tabs (All/Processing/Shipped/Delivered/Cancelled), search by order ID,
  a list of expandable `OrderCard`s:
  - Summary: order ID, date, item count, status pill, total
  - Expanded: a 3-step progress bar (Processing → Shipped → Delivered) and tracking ID, or a cancelled notice;
    item lines (thumbnail, name, color/size/qty, line total); shipping address; payment method;
    actions (View invoice, Reorder, Cancel order, the last only while Processing)
- **Profile** `/profile`: avatar with a "change photo" button, name and email; tabs:
  - *Personal Info*: full name, email, phone, date of birth, bio
  - *Address*: street, city, postal code, country, phone
  - *Password*: current, new, confirm
  - "Save changes" shows a "Saved" message for 2s (nothing is saved yet)

### 4.7 Content pages
- **About** `/about-us`: hero, stats row, story section, "What we stand for" values (Wellness first, Verified vendors, Fast, honest delivery), CTA.
- **Blog** `/blog`: dark hero, a staggered grid of `blogPosts` cards.
- **Contact** `/contact`: dark hero; info cards (address, phone, email, hours); form (name, email, subject, message). Not connected yet.

---

## 5. Current data models (mock shapes in `src/lib`)

These are the shapes the UI renders today. Field names may change when the API is designed, but the UI needs all of this information.

```ts
// Product shown in a list or card
type Product = {
  id: string;
  name: string;
  shop: string;                 // vendor/store name (the marketplace has several sellers)
  price: number;
  oldPrice: number;             // compare-at price
  discount?: string;            // display label, e.g. "15% OFF"
  rating: number;               // 0–5, one decimal
  reviews: string;              // review count (string today, should be a number)
  hue: string;                  // placeholder gradient classes → becomes an image URL
  icon: string;                 // placeholder emoji → becomes an image URL
  badge?: "Sale" | "New" | "Out of Stock";
  delivery?: string;            // e.g. "5-7 Days"
};

// Product detail page (featuredProduct)
type ProductDetail = Product & {
  sku: string;
  categories: string[];
  badges: ("Sale" | "New Arrival")[];
  gallery: { hue: string; icon: string }[];      // → image URLs
  colors: { name: string; swatch: string }[];    // hex swatch
  sizes: string[];                               // "S" … "XXXL", or "250 ML" style
  description: string[];                         // paragraphs
  descriptionBullets: string[];
  additionalInfo: [label: string, value: string][];
  ratingBreakdown: { stars: 1|2|3|4|5; pct: number }[];
};

type Review = {
  name: string;
  rating: number;
  verified: boolean;            // verified purchase
  text: string;
  thanks: number;               // helpful votes
  dislikes: number;
};

type Category = { name: string; icon: string };  // add slug, image, parent later

type CartItem = {
  id: string;
  name: string;
  shop: string;
  color: string;
  size: string;
  qty: number;
  price: number;
  oldPrice: number;
  hue: string; icon: string;    // → image URL
  inStock: boolean;             // the cart table also needs `available` (stock count) and rating
};

type OrderStatus = "Processing" | "Shipped" | "Delivered" | "Cancelled";
type Order = {
  id: string;                   // display format "#SLZ-1042"
  date: string;                 // display string today → use ISO dates
  status: OrderStatus;
  total: number;
  items: CartItem[];
  address: string;              // single line today → structured address
  payment: string;              // e.g. "Visa •••• 4242" or "Cash on delivery"
  tracking?: string;            // present when Shipped
};

type HeroSlide  = { eyebrow; badge; title; subtitle; cta; hue; icon };  // all strings
type Feature    = { title; desc; icon };
type BlogPost   = { title; category; date; comments: number; hue };
type PromoBanner = { title; desc; hue; icon; tag? };   // defined in PromoBanners.tsx
```

Money is shown in **USD** with `$` and `toFixed(2)`. Addresses and phone numbers in the mocks are from Bangladesh
(Dhaka, +880), so the store is likely BD-based. Decide on the currency before building the backend.

---

## 6. Interaction rules to keep

- Out of stock: the add-to-cart button changes to "Notify Me" (disabled on the home card, a bell icon on the shop card). The shop's "In stock only" filter hides these products.
- Quantity: minimum 1. In the cart, the maximum is the available stock.
- Discount label: shown only when it exists. Old price is shown struck through when it's higher than the price.
- Rating stars: `Math.round(rating)` filled stars out of 5.
- Checkout needs the terms checkbox ticked.
- Free shipping threshold: $60 (shown as a progress message in the cart).
- Orders can only be cancelled while `Processing`. Tracking ID appears once `Shipped`.
- Rails: dragging must not trigger link clicks. A click without movement must still navigate.
- Every animation must respect `prefers-reduced-motion`.

---

## 7. What the backend must provide

Proposed REST resources for the storefront. The admin panel manages the same resources.

| UI need | Endpoint (suggested) | Notes |
|---|---|---|
| Home rails (discount, best selling, top rated, new) | `GET /products?collection=daily-discount\|best-selling\|top-rated\|new&limit=8` | Or sort parameters: `sort=sales`, `sort=rating`, `sort=createdAt` |
| Hot deals and countdown | `GET /deals/current` | Return the products and `endsAt` (ISO); the UI counts down to it |
| Hero slides, promo banners, feature strip | `GET /content/hero-slides`, `GET /content/banners` | Managed in the admin; image URLs instead of hue/icon |
| Categories | `GET /categories` | Needs `slug` and `image`; parent/child for menus |
| Shop listing | `GET /products?q=&category=&shop=a,b&maxPrice=&minRating=&inStock=true&sort=featured\|price-asc\|price-desc\|rating&page=1&limit=12` | Response: `{ items, total, page, limit, facets: { shops[], priceMax } }` |
| Product page | `GET /products/:slug` | Full `ProductDetail`; colors/sizes become **variants** with their own stock and SKU |
| Related products | `GET /products/:slug/related` | |
| Reviews | `GET /products/:slug/reviews?page=`, `POST /products/:slug/reviews`, `POST /reviews/:id/vote` | Include the rating breakdown and average; `verified` comes from purchase history |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id`, `DELETE /cart` | Works for guests (cookie or session id) and merges into the account on login |
| Coupon and totals | `POST /cart/coupon` | Server calculates subtotal, discount, VAT, shipping and total. The UI must not do pricing math |
| Checkout | `POST /orders` | Address, payment method (card, cash on delivery, local gateways) |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/forgot-password`, OAuth for Google and Facebook | "Remember me" means a longer-lived refresh token |
| Account dashboard | `GET /me/summary` | Order count, wishlist count, reward points, wallet balance, recent orders, recently viewed |
| Orders | `GET /me/orders?status=&q=`, `GET /me/orders/:id`, `POST /me/orders/:id/cancel`, `GET /me/orders/:id/invoice`, `POST /me/orders/:id/reorder` | Status values: Processing, Shipped, Delivered, Cancelled (the admin may need Pending/Returned too) |
| Profile | `GET/PATCH /me`, `POST /me/avatar`, `PATCH /me/password` | |
| Addresses | `GET/POST/PATCH/DELETE /me/addresses` | Pages not built yet |
| Payment methods | `GET/POST/DELETE /me/payment-methods` | Page not built yet; store tokens only |
| Wishlist | `GET /me/wishlist`, `POST /me/wishlist`, `DELETE /me/wishlist/:productId` | Header badge count |
| Header badges | Comes from cart and wishlist counts | |
| Newsletter | `POST /newsletter/subscribe` | |
| Contact | `POST /contact` | |
| Blog | `GET /blog?page=`, `GET /blog/:slug` | Detail page not built yet |
| Search (header) | `GET /products?q=` or `GET /search/suggest?q=` | |

**Images:** every `hue`/`icon` placeholder becomes a real image URL (product, gallery, category, banner,
blog, avatar). Add the CDN hostname to `images.remotePatterns` in `next.config.ts`.

---

## 8. Known gaps and cleanup

1. Every product links to the same static `/shop/product-details`. This should become a dynamic route `/shop/[slug]`.
2. There are two different `ProductCard` components (home vs shop) with different styles. Consider merging them.
3. The brand name is inconsistent: "Sellzy", "MCommerce", "COMMERCE" and "Mcommerce" all appear.
4. The cart table and order summary use mock data and colors that don't match the rest of the site (see 4.4).
5. Header search, language/currency menus, social logins, newsletter, contact form and every form submit are not wired up.
6. Pages linked from the UI that don't exist yet: `/wishlist`, `/my-account/addresses`, `/my-account/payments`, checkout, blog detail, category pages, legal pages (Terms, Privacy).
7. The account pages have no login check yet. They will need one once auth exists.
8. `MobileBottomNav` links all go to `#`.
9. `reviews` counts are strings (for example "11.78k"). The API should return numbers and the UI should format them.
