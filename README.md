# Prahamya — Authentrix Sarees

A luxury marketplace for authentic handwoven sarees, designed in the editorial style of [D'Decor](https://www.ddecor.com/) — warm ivory, deep wine, antique gold, Cormorant Garamond headlines and Jost micro-typography.

Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Realtime)**.

---

## Live in this workspace

The Supabase project has already been provisioned with the full schema, seed content, storage of settings and two auth accounts. Run:

```bash
npm run dev
```

> Port 3000 was already occupied on this machine during setup, so Next.js started on **http://localhost:3001**. If port 3000 is free it will use 3000.

### Login credentials

| Role | Email | Password | Where |
| --- | --- | --- | --- |
| **Admin** | `admin@prahamya.com` | `Prahamya@2026` | `/admin/login` |
| **Customer (demo)** | `priya@example.com` | `Prahamya@2026` | `/account` |

All keys live in `.env.local`, which is git-ignored. Never commit that file or expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

---

## What is built

### Storefront

| Page | Route | Highlights |
| --- | --- | --- |
| Home | `/` | Editorial arch hero, animated value marquee, *Shop by Occasion* arches, live New Arrivals tabs, bridal & gifting editorials, weave library, styling concierge, testimonials, journal, Bangalore/All-India SEO block |
| **Best Sarees in Bangalore** | `/best-sarees-in-bangalore` | SEO landing page targeting “best sarees in Bangalore”, “authentic sarees” and “all-India shipping” — hero, trust strip, bestsellers, occasion edits, Bangalore area + India city coverage, shipping/authenticity sections and 6 FAQs with `FAQPage` schema |
| Shop all | `/shop` | Search (`?q=`), category / price / fabric filters, in-stock toggle, sorting, live stock badges |
| Daily Wear | `/collections/daily-wear` | Handloom cottons, chanderis, linens |
| Events | `/collections/event` | Katan silks, organzas, georgettes |
| The Bride | `/collections/bride` | Bridal Kanjivarams, Banarasis, Paithani |
| Kids | `/collections/kids` | Ready-to-wear sarees & lehenga sets |
| Gifting | `/collections/gifting` | Gift-boxed sarees and trousseau trunks |
| Product | `/product/[slug]` | Gallery, live inventory bar, accordions, pincode/COD check, coupons, add-to-bag, buy-now, reviews summary, related products |
| Bag | slide-over on every page | Free-shipping progress, live stock clamping, quantity steppers, subtotal/savings |
| Checkout | `/checkout` | Validated contact + shipping form, coupon validation, COD or online-link payment, server-priced order placement |
| Order tracking | `/orders/[number]` | Auto-refreshing timeline (every 5s), confirmation state, items, address, help actions |
| Track order | `/track` | Lookup by order ID + email/mobile, remembers orders placed on this device |
| Journal | `/blogs` | Category filters, featured story, card grid |
| Article | `/blogs/[slug]` | Markdown-rendered editorial with pull quotes, related stories |
| Talk to our Expert | `/expert` | Hero, how-it-works, FAQ and consultation booking form → real-time admin inbox |
| Account | `/account` | Sign up (SMTP email verification), password sign in, 6-digit email-code sign in, order history with tracking links and per-order star ratings |
| Order rating | inside `/orders/[number]` and `/account` | Customers rate each non-cancelled order 1–5 stars with an optional written review; ratings can be edited any time |
| Verify email | `/verify-email?token=` | One-click confirmation page for new signups · sends welcome email |
| Forgot / reset password | `/forgot-password`, `/reset-password?token=` | Emailed 60-minute single-use reset link, password change confirmation email |
| Wishlist | `/wishlist` | Device-persistent wishlist with live stock |
| Our Story | `/about` | Brand story, values, stats |

Wishlist and bag are persisted in `localStorage` and synced across tabs.

### Per-order star ratings

- Orders store `rating` (1–5), optional `review` (up to 1,000 characters) and `rated_at`. Cancelled orders cannot be rated; customers can update their rating and review at any time.
- Customers rate orders from the **live tracking page** (`/orders/[number]`) or their **account order history** (`/account`) using the reusable `components/orders/OrderRating.tsx` star widget (hover states, accessible radio group, optional review, edit/cancel).
- `POST /api/orders/[orderNumber]/rating` authorizes the request with either the order's UUID tracking token (link/account) or the checkout email / phone (contact lookup), validates the rating, rejects cancelled orders, saves it and returns the refreshed public order payload.
- Tracking, account APIs and RPC order payloads include `rating`, `review` and `rated_at`. Saving a rating triggers realtime updates so the admin order table/detail modal reflects it immediately.
- Admin **Orders** shows star ratings in a dedicated column and the full stars + written review inside the order detail modal. Seeded demo orders `PRG-20261209-A00001` and `PRG-20261217-A00002` carry sample ratings.

### SEO & discoverability

- **Target keywords:** *best sarees in Bangalore*, *best sarees in Bengaluru*, *authentic sarees*, *authentic handwoven sarees*, *buy sarees online Bangalore*, *Kanjivaram / Banarasi / bridal sarees Bangalore*, *all-India shipping sarees*.
- **Metadata:** root layout sets `metadataBase`, default title/description, keywords, OpenGraph, Twitter cards, robots directives and icons from `lib/seo.ts`. Every indexable page overrides title, description, keywords, canonical URL and social image.
- **Social card:** dedicated 1200×630 `/images/og-image.jpg` (“The Best Sarees in Bangalore · Authentic handwoven sarees · All-India shipping”).
- **Structured data (JSON-LD):**
  - Home: `ClothingStore`/Organization (with `areaServed` Bangalore + India), `WebSite` + `SearchAction`, featured `ItemList`
  - Landing page: Organization, `WebPage`, `BreadcrumbList`, `FAQPage`, bestseller `ItemList`
  - Shop / collections: `CollectionPage` + `ItemList`, `BreadcrumbList`
  - Products: `Product` with price, availability (from live stock), SKU, ratings and INR offer; `BreadcrumbList`
  - Journal: `BlogPosting`/`Blog`, `BreadcrumbList`
  - Expert page: `Service`, `FAQPage`, `BreadcrumbList`
- **Crawl files:** `app/robots.ts` allows the storefront and blocks `/admin`, `/api`, cart/checkout/account/order/auth pages; `app/sitemap.ts` generates static pages, collections, all active products and published journal posts with image entries.
- **Internal linking:** homepage SEO block, footer “Best Sarees in Bangalore” link, collection-page links to the Bangalore landing page, and popular-search chips.
- Set `NEXT_PUBLIC_SITE_URL` to your production domain before building so canonicals, OpenGraph URLs, sitemap and JSON-LD all use the live domain.

### Account & email flows (SMTP via Nodemailer)

All transactional email is sent through the SMTP server configured in `.env.local` (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS`, `EMAIL_FROM`), using branded HTML + plain-text templates in `lib/email/templates.ts` and `lib/email/mailer.ts`.

| Trigger | Email | How it works |
| --- | --- | --- |
| Sign up | Verify your email | `POST /api/auth/signup` creates an unconfirmed Supabase Auth user, stores a hashed one-time token in `auth_email_tokens` (24-hour expiry) and emails `/verify-email?token=…`. Resending (`POST /api/auth/resend-verification`) is available from the sign-in error state with a 45-second cooldown. |
| Email verified | Welcome to Prahamya | `/verify-email` confirms the token, sets `email_confirm = true` + `profiles.email_verified = true`, then sends a welcome email. Verification is required before password or code sign-in. |
| Password sign in | New sign-in alert | After a successful password sign-in the browser calls `POST /api/auth/signin-notify`; the signed-in user receives a security alert with time (IST) and device/browser. |
| Passwordless sign in | 6-digit sign-in code | “Sign in with a 6-digit email code” → `POST /api/auth/signin-code/request` emails a 10-minute, single-use code (5 wrong attempts lock it). `POST /api/auth/signin-code/verify` validates it and returns a Supabase magic-link token hash which the browser exchanges for a real Supabase session via `verifyOtp`. |
| Forgot password | Reset your password | `POST /api/auth/forgot-password` emails a 60-minute single-use link; the response never reveals whether an account exists. |
| Password reset | Password changed | `/reset-password?token=…` calls `POST /api/auth/reset-password`, updates the Supabase Auth password, invalidates any other reset links and emails a confirmation. |
| Order placed | Order confirmation (customer) + New order alert (admin) | `POST /api/orders` schedules emails after responding (`after()`), so SMTP latency never delays checkout. The customer email contains items, totals, address, payment note and a live tracking link; the admin alert goes to `ADMIN_NOTIFY_EMAIL` with a link to the order in the console. |
| Order status changed | Shipping/status update (customer) | `PATCH /api/admin/orders/[id]` (and order cancellation) emails the customer whenever the fulfilment status actually changes, with the new status, optional note/location, journey-so-far and live tracking link. |

Security notes:

- Tokens and codes are never stored in plain text — `lib/auth-tokens.ts` stores keyed HMAC-SHA256 hashes and supports expiry, single use and attempt limiting.
- `profiles.email_verified` can only be written by the server (RLS allows users to read their own profile, not update it).
- `EMAIL_TLS_REJECT_UNAUTHORIZED=false` exists for local machines whose antivirus re-signs TLS certificates (set in this workspace due to Norton Web/Mail Shield). Leave it unset in production for strict TLS verification; use `EMAIL_TOKEN_SECRET` (optional) to separate token hashing from the Supabase service-role key.

### Admin console (`/admin`)

Protected by Supabase Auth + role check (`profiles.role = 'admin'`) in the proxy, the server layout and every API route.

- **Overview** — live KPIs, 7-day revenue chart, pipeline breakdown, recent orders, low stock, best sellers, consultations.
- **Orders** — search / tabs, real-time new-order alerts, detail modal with customer, address, items, totals, timeline, status & payment updates, and the customer's star rating + written review. Changing status inserts a tracking event that appears on the customer's tracking page. Cancel & restock restores inventory.
- **Products** — full CRUD, publish/draft toggle, feature flag, pricing, stock, weave details, and **multi-image upload** with previews, reorder arrows, "make main" and remove.
- **Media uploads everywhere** — product photos, category covers, journal covers, hero/about images and editorial banners are uploaded directly from the computer or phone into the public Supabase Storage bucket `prahamya-media` (`products/`, `categories/`, `journal/`, `banners/`, `about/`). Multiple files can be dropped or selected at once (up to 10 per product); no URL typing is needed.
- **Live Inventory** — real-time stock table with inline `− / +`, direct entry and Save; low-stock / sold-out filters; updates broadcast instantly to open product pages, product cards and shopping bags.
- **Categories** — create/edit/hide/delete occasion categories (slug renames cascade to products).
- **Journal** — write/edit/publish/draft/delete articles with markdown content.
- **Testimonials** — curate the homepage testimonials.
- **Appointments** — real-time inbox for *Talk to our Expert* requests; detail view, status pipeline, WhatsApp / email follow-up.
- **Settings** — announcement bar, homepage hero, Our Story, bridal & gifting banners, shipping threshold/fee, COD & online options, contact details, and coupon management (`FESTIVE10`, `FIRSTDRAPE` seeded).

### Real-time architecture

- **Inventory** — `products` table is in the `supabase_realtime` publication with public `SELECT` RLS. Product pages, product grids, the cart provider, the admin inventory page and the admin dashboard subscribe to `postgres_changes` on `products`.
- **Orders** — admin screens subscribe to `orders` and `order_events`; new orders trigger live alerts and lists refresh automatically.
- **Customer tracking** — `/orders/[number]` polls the security-definer RPC every 5 seconds until delivered/cancelled, showing an "auto-updating" indicator and a live-change banner.
- **Appointments** — admin inbox subscribes to `inquiries` inserts.

### Image uploads

- Bucket: **`prahamya-media`** (public read, 10 MB per file, JPG / PNG / WEBP / AVIF / GIF). `npm run db:setup` ensures it exists, and the upload route creates it automatically if missing.
- Endpoint: `POST /api/admin/upload` (admin-only, `multipart/form-data` with `files` and `folder`). `lib/auth`'s admin check protects it; uploads use the server-side service role key, so no storage keys ever reach the browser.
- The reusable `components/admin/ImageUploader.tsx` handles drag & drop, multi-select, client-side type/size validation, upload progress, previews, removal, reordering and choosing the main product image (first image = hero image on the product page and card).
- Product images are stored as an ordered `text[]` of Supabase Storage public URLs; categories, journal posts and site banners store a single uploaded URL in the same way. Existing seeded images keep their local `/images/...` paths and can be replaced with uploads at any time.

### Database

Schema: [`supabase/schema.sql`](supabase/schema.sql) · Seed: [`scripts/seed.ts`](scripts/seed.ts) + [`lib/seed-data.ts`](lib/seed-data.ts)

Tables: `profiles` (with `email_verified`), `auth_email_tokens`, `categories`, `products`, `orders`, `order_items`, `order_events`, `blog_posts`, `inquiries`, `testimonials`, `coupons`, `settings`.

Key security-definer functions:

- `place_order(p_customer, p_items, p_payment_method, p_coupon_code, p_user_id)` — locks product rows, validates stock and coupons, computes **all totals server-side**, atomically decrements stock, creates the order, items and first tracking event, and returns the order number + tracking token.
- `track_order(order_number, contact)` — returns the full order payload only when the supplied email or phone matches.
- `get_order_by_token(token)` — private order view for the customer's own device.
- `is_admin()`, `handle_new_user()` — role checks and automatic profile creation.

Row-level security is enabled on every table. Public reads are limited to active products / categories / published posts / active testimonials / settings; orders, items, events and inquiries are admin-only through RLS, while customers use the RPCs above through server routes.

To rebuild the database from scratch (applies schema + reseeds content, settings, sample orders and auth users):

```bash
npm run db:setup
```

> The seed upserts content and settings; product stock is not overwritten for existing products. Use with care after editing content in production.

---

## Project structure

```
app/
  (storefront)/        public storefront routes + layout (header, footer, bag, WhatsApp)
  admin/login/         split-screen admin sign in
  admin/(dashboard)/   protected console pages (overview, orders, products, inventory,
                       categories, blogs, testimonials, inquiries, settings)
  api/                 order placement + tracking, coupons, inquiries, account orders,
                       admin CRUD endpoints
components/
  admin/               console shell + feature components
  checkout/ orders/ expert/ account/ shop/ product/ home/ store/ ui/ layout/
lib/
  data.ts              server-side data access (service role, with seed fallback)
  seed-data.ts         categories, 30 products, 5 journal articles, sample orders, settings
  types.ts             shared types + tracking status metadata
  supabase/            browser / server / admin clients
  auth.ts api.ts       admin session verification
  auth-tokens.ts       hashed one-time email tokens, cooldowns, OTP attempt limiting
  email/mailer.ts      Nodemailer SMTP transport
  email/templates.ts   branded HTML/text email templates
  seo.ts               metadata helpers, keyword list, JSON-LD schema builders
  email/notifications.ts  order/signup/password notification helpers
app/sitemap.ts         dynamic XML sitemap (pages, collections, products, journal)
app/robots.ts          crawl rules
app/(storefront)/best-sarees-in-bangalore/   SEO landing page for Bangalore + all-India shipping
proxy.ts               Next 16 proxy protecting /admin/* (refreshes Supabase session)
supabase/schema.sql    full database schema, RLS, RPCs, grants, realtime publication
scripts/seed.ts        idempotent setup + seed script
```

## Environment & deployment

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
EMAIL_FROM=
EMAIL_HOST=
EMAIL_PORT=
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
EMAIL_USE_TLS=
ADMIN_NOTIFY_EMAIL=
SUPPORT_EMAIL=support@prahamya.com
```

`NEXT_PUBLIC_SITE_URL` is used to build links inside verification, reset and order emails — set it to your production HTTPS domain before going live.

Deploy on Vercel (or any Node host) with these variables. In Supabase → Authentication → URL Configuration, add your production domain to Site URL and Redirect URLs. Image uploads use the `prahamya-media` bucket created in your Supabase project; `next.config.ts` already allows Supabase Storage URLs through `next/image`.
 
## Notes & sensible next steps

- **Payments**: checkout supports Cash on Delivery and "Pay online (UPI / Card)" where the concierge shares a payment link. No payment gateway is connected yet — integrate Razorpay/Cashfree inside `POST /api/orders` or as a webhook that flips `payment_status` to `paid`.
- **Support address:** `SUPPORT_EMAIL` (defaults to `support@prahamya.com`) is shown in the password-changed and sign-in alert emails and is used as the **Reply-To** for all outgoing emails, so customer replies land in the support inbox. `ADMIN_NOTIFY_EMAIL` remains the recipient for internal new-order alerts.
- **Transactional email**: signup verification, welcome, passwordless sign-in codes, password reset + confirmation, sign-in alerts, order confirmations, admin new-order alerts and shipping/status updates are all wired to SMTP. Order emails run through Next.js `after()` so a slow mail server never blocks checkout or admin updates. If you later add WhatsApp/SMS alerts, hook them into the same notification helpers in `lib/email/notifications.ts`.
- **Image optimisation**: seeded product photos are from Pexels (free license) and the brand logo is stored at `public/images/logo.webp`. New photos uploaded from the admin are served from Supabase Storage; replace seeded photos any time via the uploader. Removed images are only unlinked from the product/category/banner; their files remain in the bucket for reuse and can be pruned periodically in Supabase → Storage.
- **Admin roles**: to add another admin, create the user in Supabase Auth and set their `profiles.role` to `admin`.
