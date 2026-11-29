# GeoTerra Press — Project Instructions

**Read this before touching schema, copy, or payment code.** These are
binding decisions already made for this project — don't re-litigate them
without an explicit instruction from Prince to change course.

## What this is

A single-seller ebook store. Prince (the owner) uploads ebooks; customers
browse, preview a sample, pay, and get instant access to download the
full PDF. No physical goods, no multi-vendor marketplace.

## Binding decisions (Section 0 of the build guide)

| Decision | Choice | Why |
|---|---|---|
| Goods type | Digital (ebooks, PDF), **plus optional printed hardcopy editions** | Hardcopy editions enabled 2026-08-11 at Prince's explicit request — reverses the original digital-only framing. Scoped narrowly: per-title, admin-toggled (`ebooks.hardcopy_available` + independent `hardcopy_price`), no shipping/courier API integration — fulfillment is a manual admin workflow (see `orders.shipping_status` below) |
| Seller model | Single seller | No vendor tables, no payouts |
| Accounts | **Required** (no guest checkout) | Customers need persistent access to re-download past purchases |
| Payment processor | **PesaPal** (sandbox first) | Standing default, Uganda/East Africa coverage |
| Currency | UGX | Matches PesaPal/Uganda market |
| Delivery | Instant digital delivery | A signed, time-limited download URL is issued the moment payment clears (inside the IPN handler) |
| Preview mechanism | Separate preview/sample PDF per ebook, uploaded by admin, served from a **public** bucket | Simpler MVP than page-splitting a PDF programmatically |
| Full ebook file | Served from a **private** bucket, only via a short-lived signed URL issued after a verified purchase | Never public — this is the thing being sold |
| Design system | **"Editorial press" redesign** (chosen 2026-11-28, replaces "Skylight UI") — serif display type, warm paper tones, ink + one earth accent, topographic linework, books shown as physical objects | Prince felt Skylight UI (gradient text, frosted glass, orbs, dot grid) read as AI-generated. `DESIGN.md` now documents the new system (tokens in `src/app/globals.css`) |
| Supabase project | `geoterra-press` (`acpvctyzhlvodjghtiyw`, eu-central-1, org GRIDATLAS) | Created 2026-11-28; old project `gymkmpfkwdjqbmyssukl` no longer exists. Migrations 0001–0005 applied; catalogue seeded from the manuscripts (`supabase-seed/0001_catalogue.sql`, prices provisional) |
| Brand name | "GeoTerra Press" — tagline "Practical Ebooks for the Geospatial Mind" | Rebranded from "Digital Era Books" on 2026-08-04, then recapitalized from "Geoterra Press" to "GeoTerra Press" the same day, both at Prince's explicit request; meta description: "GeoTerra Press offers ebooks on GIS, geospatial workflows, and practical learning guides for professionals and curious minds alike." |

## Compliance framing (Section 12)

Ebooks-specific tripwires — apply to every product listing, not just
obviously risky ones:

- ✅ Only list ebooks Prince actually holds the rights to (his own
  writing, or explicitly licensed/public-domain content).
- ❌ Never claim guaranteed income/results for any "how to make money" or
  self-help title — frame as "strategies discussed in this book", never
  "guaranteed to earn you X".
- ✅ Cover art must be original or licensed — no scraped/stolen cover
  images.

## Data model additions specific to this project

Beyond the generic guide shape (Section 3):

- `ebooks` (the "Product" table): `id, title, author, category_id,
  short_description, long_description, price, cover_url, preview_file_path
  (public bucket), full_file_path (private bucket), active, created_at`.
  No `stock_quantity` — digital goods are unlimited.
- `entitlements`: `id, user_id, ebook_id, order_id, created_at` — one row
  per (user, ebook) that grants download access. Created inside the
  PesaPal IPN handler the moment `payment_status` flips to `completed`.
  This is what account/download pages check against, not `orders` directly.
- `orders.items` — jsonb snapshot as per the generic guide (ebook_id,
  title, price_at_purchase), now with a `format: 'ebook' | 'hardcopy'` per
  line item. A hardcopy line never creates an `entitlements` row — it's a
  physical good, not a download.
- Fulfillment lifecycle collapses to `placed → completed` (per Section 3
  guidance for digital goods) for the order as a whole — that part never
  gained shipping states. Physical fulfillment for hardcopy lines is
  tracked independently via `orders.shipping_status` (`not_applicable →
  pending → shipped → delivered`), advanced manually by the admin from the
  order detail page. `orders.shipping_address` / `shipping_city` /
  `customer_phone` are only populated when the order has a hardcopy line.
- `ebooks.hardcopy_available` (boolean) + `ebooks.hardcopy_price` (numeric)
  — admin-set per title. `hardcopy_price` is required whenever
  `hardcopy_available` is true (enforced by a check constraint).

## Stack (per Section 1, no deviations)

Next.js App Router + TypeScript + Tailwind, Supabase (Postgres + Auth +
Storage + RLS), PesaPal, Vercel. No ORM — `@supabase/supabase-js`
directly.

## Storage buckets

- `covers` — public. Marketing images, no RLS needed beyond the public
  bucket itself.
- `previews` — public. Sample PDFs, same reasoning as covers.
- `ebooks-full` — **private**. Only ever accessed via
  `createSignedUrl` from server code, after checking the caller has a
  matching `entitlements` row (or is admin).

## Standing reminders

- Never trust client-sent price at checkout — re-fetch from `ebooks`
  server-side.
- Admin is a role flag (`profiles.role = 'admin'`), not a separate login
  system.
- `PESAPAL_ENV` defaults to `sandbox`; never flip to `live` without an
  explicit, separate go-ahead. **Prince gave that go-ahead on 2026-11-29:**
  Vercel Production is now `PESAPAL_ENV=live`, with the live IPN
  `https://geoterrapress.com/api/pesapal/ipn` registered on the live PesaPal
  account and its id in `PESAPAL_IPN_ID`. Local `.env.local` stays on
  `sandbox` so development never charges real money.
- Every admin mutating action re-verifies `role = 'admin'` server-side,
  not just hides the button.
- Every button triggering a server action needs visible pending-state
  feedback.
