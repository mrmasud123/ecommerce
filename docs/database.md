# Database design

The schema lives in `apps/api/prisma/schema.prisma` (PostgreSQL, through Prisma). This page explains how
the tables fit together and the rules the API must follow when writing to them.

Conventions: ids are cuid strings, money is `Decimal(12, 2)` in BDT, and table and column names are
snake_case. Rows that change have `updated_at`.

## Areas at a glance

| Area | Tables | Used by |
|---|---|---|
| Accounts | `users`, `oauth_accounts`, `user_sessions`, `user_tokens`, `addresses` | Login and signup, Google/Facebook login, "Remember me", password reset, saved addresses |
| Vendors | `vendors`, `vendor_payout_accounts`, `vendor_payouts`, `vendor_ledger_entries` | Vendor approval, commission, vendor balance and payouts |
| Catalogue | `categories`, `brands`, `products`, `product_images`, `product_specifications`, `product_options`, `product_option_values`, `product_variants`, `product_variant_option_values`, `stock_movements` | Shop page, product page (gallery, colour and size, additional info), stock history |
| Shopping | `carts`, `cart_items`, `wishlist_items`, `recently_viewed`, `stock_alerts` | Cart (guests too), wishlist, "Recently viewed", "Notify me" |
| Reviews | `reviews`, `review_images`, `review_votes` | Reviews tab, verified purchase, "Was this helpful?" |
| Promotions | `promotions`, `promotion_targets`, `coupons`, `order_discounts` | Weekly and monthly deals, flash sales, coupon codes |
| Orders | `orders`, `vendor_orders`, `order_items`, `order_status_history`, `payments`, `refunds`, `return_requests`, `shipping_zones` | Checkout, my orders, admin orders, delivery charges, returns |
| Customer | `wallet_transactions`, `reward_point_transactions`, `notifications` | Account dashboard (wallet, reward points) |
| Content | `banners`, `home_sections`, `home_section_products`, `pages`, `faqs`, `newsletter_subscribers`, `contact_messages` | Hero slider, home rails, policy pages, FAQ, newsletter, contact form |
| System | `settings`, `audit_logs` | Store settings, record of admin actions |

## How the main parts connect

```
users ─┬─ vendors ── products ─┬─ product_variants ── cart_items ── carts
       │                       ├─ product_images / product_specifications
       │                       └─ product_options ── product_option_values
       │
       └─ orders ─┬─ vendor_orders (one per vendor) ── order_items
                  ├─ order_discounts ── promotions / coupons
                  ├─ payments ── refunds
                  └─ order_status_history
```

## Products and variants

- Every product has **at least one variant**. A product without colours or sizes has one default variant
  (`is_default = true`, empty `title`). The API creates it together with the product.
- **SKU and stock belong to the variant**. Price is on the variant too. `products.price` and `products.old_price` are a
  copy of the lowest variant price, so the shop can sort and filter by price. Update the copy whenever variants change.
- Colour and size: `product_options` (Color, Size) → `product_option_values` (Red with its hex swatch, XL)
  → `product_variant_option_values` says which values make up each variant (Red + XL).
- Change stock through the API so each change writes a `stock_movements` row with its reason
  (order, cancel, return, restock, adjustment).
- `rating`, `review_count`, `sold_count` and `view_count` on `products` are running totals. Update them when a review
  is approved or an order is delivered. Lists can then sort by "best selling" or "top rated" without counting.

## Multivendor

- A checkout makes **one `orders` row** (what the customer sees, with one total and one payment) and **one `vendor_orders` row per vendor**.
  Each vendor confirms, packs and ships their own part with their own tracking number.
- Every `order_items` row points to both the order and the vendor order. It copies the name, SKU, price and
  **commission rate at the time of sale**, so later edits never change old orders.
- Commission rate: use the category's `commission_rate` when it is set, otherwise the vendor's.
- When a vendor order is delivered, add a `SALE` row to `vendor_ledger_entries` for `vendor_earning`.
  Payouts add `PAYOUT` rows, and returns add `REFUND` rows. The vendor's balance is the latest `balance_after`.
- Until other vendors join, the store's own products belong to one "house" vendor.

## Promotions (weekly, monthly and other deals)

One `promotions` row describes one deal. The admin creates and controls it from the panel:

| Question | Columns |
|---|---|
| What discount? | `type` (PERCENTAGE / FIXED_AMOUNT / FREE_SHIPPING), `value`, `max_discount_amount`, `min_order_amount` |
| On what? | `scope`: ALL_PRODUCTS, ORDER (the whole order total), or TARGETED with rows in `promotion_targets` (products, categories, vendors or brands) |
| How is it used? | `trigger`: AUTOMATIC (the price drops by itself and the card shows `badge_label`) or COUPON (needs a code from `coupons`) |
| When? | `starts_at` / `ends_at`, plus `repeat`: NONE, DAILY, WEEKLY (`days_of_week`, 0 = Sunday), MONTHLY (`days_of_month`), and an optional `daily_start_time`–`daily_end_time` window in `timezone` (Asia/Dhaka) |
| How often? | `usage_limit`, `usage_limit_per_user`, `first_order_only`. Coupons can also have their own limits |
| On/off | `status`: DRAFT, ACTIVE, PAUSED, ENDED |
| Who pays? | `funded_by`: PLATFORM or VENDOR. A vendor-funded discount comes off the vendor's earning |
| Clashes | The higher `priority` wins. Promotions with `is_stackable` add on top |

A promotion is **running now** when all of these are true: its status is ACTIVE, the time is between `starts_at` and `ends_at`, today
matches `repeat` (day of week or day of month), the time is inside the daily window if one is set, and the
usage limits are not reached.

Examples:

- **Friday Deal**: 15% off Home & Kitchen. TARGETED to that category, AUTOMATIC, `repeat` WEEKLY, `days_of_week` [5].
- **Month-start sale**: ৳200 off orders over ৳2000 with code MONTH200. Scope ORDER, COUPON, `repeat` MONTHLY, `days_of_month` [1–7].
- **Night flash sale**: 20% off chosen products, 8 pm to 11 pm for one week. DAILY with a daily time window.

Each discount applied at checkout is saved in `order_discounts` with a copy of its label, code and amount.
That table is what usage limits count, and it is what discount reports read. The home page "Weekly Deals" rail with a countdown is a
`home_sections` row with `source = PROMOTION`. The countdown ends at the end of the promotion's current active window.

## Orders, payments, returns

- `orders.status`: PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED (or CANCELLED / RETURNED).
  `payment_status` is tracked separately (cash on delivery stays UNPAID until the courier collects).
- Every status change writes `order_status_history`, which drives the order timeline.
- The delivery address is **copied into the order**, so editing a saved address later doesn't change old orders.
- `shipping_zones` sets the delivery charge, the free-delivery threshold and the delivery days by district
  (for example Inside Dhaka and Outside Dhaka).
- `payments` holds each payment attempt (bKash, card, or cash collected by the courier). `refunds` are tied to a payment and,
  when they come from a return, to the `return_requests` row.

## Not included yet

These can be added later without changing the tables above: blog posts, saved cards (if card payments are added, store
gateway tokens only), detailed admin staff permissions (today every ADMIN can do everything), multiple warehouses, and product Q&A.
