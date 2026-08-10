# Building an E-Commerce Store with Claude Code — Operating Guide

**Audience: Claude Code, at the start of a new e-commerce project.** The
user has already described their idea (product, sector, target market —
whatever they've said in the conversation). Nothing here needs to be
handed back to the user to fill in. This document tells you, Claude Code,
how to take that idea and turn it into a working store: the decisions to
make on the user's behalf (with defaults, not open questions), the
architecture to build, and the pitfalls that actually happened last time
this was built, so they aren't rediscovered the hard way again.

This guide is sector-agnostic by design — it was distilled from building
one specific store (a single-seller physical-goods shop), but every
section is written to generalize to ebooks, digital art, subscription
boxes, courses, or anything else. Where something is genuinely
sector-specific (like content-compliance framing), the guide tells you
how to derive the specific rule from the general principle rather than
listing every sector.

**How to use this document:** read Section 0 first and resolve it
silently against whatever the user has already told you about their
idea — infer, don't interrogate. Then treat Sections 1–16 as the default
architecture and build order; deviate only where the user's idea gives
you a concrete, stated reason to (e.g., they've explicitly said "digital
downloads only," or named a different target market PesaPal doesn't
serve). Section 17 gives the build order to actually execute.

---

## 0. Deriving the project's shape from the user's idea

Before writing any code, work out the following from what the user has
already told you. Most of these have a safe, statable default — apply it
and move on. Only stop to ask the user directly (one focused question,
not a checklist) when the answer would silently commit them to something
consequential and hard to reverse, and nothing they've said implies an
answer either way.

| Question | Default if unstated | When to actually ask instead of defaulting |
|---|---|---|
| Physical or digital goods? | Infer directly from what they're selling (ebooks/courses/licenses → digital; anything shipped/delivered → physical) | Almost never ambiguous — the product itself tells you |
| Single seller or marketplace? | Single seller (see Section 2) | If they describe multiple independent sellers/vendors up front |
| Target market / currency | Infer from the user's own location/context if stated, else ask once if payment routing genuinely can't proceed without it | Ask only if it changes the payment processor (Section 5) |
| Payment processor | **PesaPal**, always, per Section 5 | Only deviate if the target market is one PesaPal doesn't cover at all — state that plainly and pick the closest equivalent, don't ask the user to choose from a menu |
| Delivery model | Manual coordination for physical goods; instant digital delivery for digital goods (see Section 6) | Don't ask — build the simplest version for the goods type and say so |
| Regulatory/content-compliance sensitivity | Derive from the sector using the tripwire table in Section 12, state the resulting content rule back to the user as a decision you've made, don't wait for approval to start applying it | Ask only if the sector is genuinely novel and no analogous tripwire exists |
| Guest checkout vs required accounts | Required accounts (see Section 2) | State it as the default rather than asking, unless the user's idea implies high one-off/anonymous purchase intent (e.g. a single digital download with no ongoing relationship) |
| Catalog size | Doesn't change the architecture below at any scale under a few thousand SKUs — ignore this entirely unless the user states a large number | — |
| Brand name / visual mood | Take whatever the user has already said; if nothing was said, propose one direction in Section 13's terms and move forward rather than blocking on it | Only ask if the user has expressed a design preference you're unsure how to interpret |

Two of these change the architecture more than anything else, so get them
right immediately and write them down as binding decisions in the new
`CLAUDE.md` before building further:

- **Physical vs digital** changes fulfillment entirely (see Section 6).
- **Regulatory/policy sensitivity** changes how product copy must be
  written and reviewed (see Section 12) — get this right before writing
  a single product description, not after.

---

## 1. Default Tech Stack (and when to deviate)

| Layer | Default choice | Why | Deviate when |
|---|---|---|---|
| Frontend + API | Next.js (App Router), API routes / route handlers in the same app | One deployable unit, server components remove a whole client-fetch layer, Server Actions replace most form-handling boilerplate | You need a separate mobile app sharing a backend — then split a real API out |
| Styling | Tailwind CSS | Fast, constrains you to a design system instead of one-off CSS | — |
| Database | Supabase (managed Postgres) | Free tier, built-in Auth + Storage + RLS + realtime, one dashboard instead of three services | Already invested in another Postgres host, or need multi-region — plain Postgres + your own auth |
| Data access | `@supabase/supabase-js` directly, no ORM | Keeps setup light; RLS is your authorization layer, not the ORM | Catalog/joins get genuinely complex — Prisma/Drizzle then, but discuss the tradeoff first, don't default to it |
| Auth | Supabase Auth (`@supabase/ssr`) | Email/password (or OAuth) out of the box, integrates with RLS via `auth.uid()` | — |
| File storage | Supabase Storage | Same project, same RLS model, public/private buckets | Very large media (video) — consider a CDN-fronted bucket (S3 + CloudFront) instead |
| Payments | PesaPal (see Section 5) | Standing default for future projects — East Africa mobile money + card coverage | Only if the target market genuinely isn't covered (e.g. a purely US/EU digital-goods store) |
| Hosting | Vercel | Zero-config Next.js deploys, preview URLs, env var management | — |

**Two services total is the target**: your host (Vercel) + your database
(Supabase), plus whichever payment processor(s) you need. Resist adding a
third infra service (a separate queue, a separate auth provider, a
separate CDN) unless a specific, named requirement forces it.

---

## 2. Decide the shape of the business first

Before any schema work, pin down these binding decisions and write them
into `CLAUDE.md` immediately (a "decisions already made, don't
relitigate" section, like this guide's source project had). Getting these
wrong costs a rebuild later; getting them written down early costs
nothing.

- **Single seller vs marketplace.** A single-seller store has no vendor
  table, no payout/commission logic, no vendor onboarding flow. If you
  might expand to multi-vendor later, still build single-seller first —
  do not build speculative vendor infrastructure for a hypothetical.
- **Guest checkout vs required accounts.** Required accounts simplify
  order-history/tracking and RLS ("every order row has a real
  `user_id`"), at the cost of a small signup-friction tax on
  conversion. Guest checkout is friendlier for one-off buyers but means
  order lookup has to work by order-id + email/phone instead of by
  session. Pick one and state it as a binding decision — this is the
  single most re-litigated architecture question in an e-commerce build.
- **Manual fulfillment vs automated.** Manual (you personally coordinate
  delivery, or the "product" is a license key you paste in) needs zero
  logistics code. Automated (courier API, instant digital delivery)
  needs a real integration. Don't build automation "just in case" —
  build manual first, it's usually the actual MVP.

---

## 3. Core Data Model (generic)

This shape is deliberately sector-agnostic — swap field names/units for
your product type, keep the relationships.

```
Product
- id
- name
- category                 (see Section 4 — make this admin-extensible, not hardcoded)
- short_description        (shown on listing cards)
- long_description / detail note   (sector-specific framing — see Section 12)
- price
- unit                     (piece, bundle, license, subscription-month...)
- stock_quantity           (physical) OR license_count / is_unlimited (digital)
- images[]
- active                   (bool — soft "unpublish" instead of delete)
- fulfillment_type         (optional: "physical" | "digital" | "service" — lets one
                             catalog mix product types if needed)
- created_at

Profile                    (one row per auth user, created via a DB trigger on signup)
- id                       (references auth.users.id)
- full_name
- phone / contact
- role                     (customer | admin)

Category                    (a REAL TABLE, not a hardcoded array — see Section 4)
- id
- name (unique)
- created_at

Order
- id
- user_id                  (references auth.users.id — every order belongs to an account,
                             or a guest_email/guest_token if you chose guest checkout)
- customer_name, phone, delivery_address (or: delivery_method + digital-delivery fields)
- items[]                  (jsonb snapshot: product_id, qty, price_at_purchase, name —
                             a SNAPSHOT, not a live join to products, so historical orders
                             don't change if you edit/delete a product later)
- total
- payment_status           (pending | completed | failed | cancelled)
- status                   (fulfillment lifecycle — see below)
- payment_transaction_id
- created_at
```

**Fulfillment status lifecycle** — pick a small fixed set and stick to
it. For physical goods: `placed → processing → out_for_delivery →
delivered`. For digital goods, this can collapse to just
`placed → completed` (or `placed → delivered` the instant payment clears
and a download link/license key is issued) — don't keep unused delivery
states around for a digital product.

**Why `items` is a jsonb snapshot, not a foreign key join:** if a customer
buys a product and you later edit its price or delete it, their order
history must still show what they actually paid. Always copy
`name`/`price` into the order at purchase time.

---

## 4. Admin-extensible everything

A recurring mistake worth naming explicitly: **don't hardcode categories,
tags, units, or any other "list of options" as a code constant.** The
first time an admin needs a new one, you're back in the editor changing
an array and redeploying. Instead:

1. Give it a real table (`categories`, `tags`, whatever) with just
   `id`, `name unique`, `created_at`.
2. RLS: anyone can `select`, only admins can write.
3. The admin product form gets a dropdown of existing values **plus** an
   "+ Add new…" option that swaps in a free-text field.
4. On product save, upsert whatever value the admin used into the table
   (`.upsert({name}, {onConflict: "name", ignoreDuplicates: true})`) —
   this means there's no separate "manage categories" screen needed;
   new categories get captured as a side effect of normal product entry.
5. Every public listing page (home, shop/catalog, filters) reads from
   that table, never from a code constant.

This one pattern (a tiny lookup table + upsert-on-save) generalizes to
almost every "admin should be able to add new X" requirement without
needing a dedicated CRUD screen for X.

---

## 5. Payment Integration — PesaPal (default processor)

**PesaPal is the standing default payment processor for future projects**
(mobile money + card, strong coverage in Uganda/East Africa) — build
straight to it rather than re-evaluating processors each time. The
pattern below is the exact shape that was built and confirmed working in
the source project; reuse it near-verbatim, only swapping business logic
(order shape, currency if ever not UGX, email copy).

### 5.1 Concepts and credentials

- Two environments: **sandbox** (`https://cybqa.pesapal.com/pesapalv3`)
  and **live** (`https://pay.pesapal.com/v3`). Drive which one is active
  from a single `PESAPAL_ENV=sandbox|live` env var — default to
  `sandbox`, and never flip it to `live` without an explicit, separate
  go-ahead from whoever owns the business decision.
- Credentials: `PESAPAL_CONSUMER_KEY` / `PESAPAL_CONSUMER_SECRET` (a
  distinct key/secret pair per environment — keep sandbox and live pairs
  both in `.env.local`/host env vars, gitignored, never committed).
- Auth is a short-lived bearer token (~5 minutes) fetched fresh per
  server-side operation via `POST /api/Auth/RequestToken` — don't cache
  it long-term, just re-fetch it every time you need to call another
  PesaPal endpoint.
- One extra piece of setup state: an **IPN id**. You register your
  webhook URL once per environment via `RegisterIPN`, PesaPal gives back
  an `ipn_id`, and you store that as `PESAPAL_IPN_ID` — every order
  submission after that references this id. This has to be redone if
  your deployed URL ever changes (new domain, moved off the throwaway
  Vercel URL to a custom domain, etc).

### 5.2 A thin server-only client wrapping four PesaPal endpoints

Put this in something like `src/lib/pesapal/client.ts`, marked
`import "server-only"` so it can never accidentally end up in a client
bundle (it holds the consumer secret):

```ts
import "server-only";

const BASE_URLS = {
  sandbox: "https://cybqa.pesapal.com/pesapalv3",
  live: "https://pay.pesapal.com/v3",
} as const;

function config() {
  const env = process.env.PESAPAL_ENV === "live" ? "live" : "sandbox";
  const consumerKey = process.env.PESAPAL_CONSUMER_KEY;
  const consumerSecret = process.env.PESAPAL_CONSUMER_SECRET;
  if (!consumerKey || !consumerSecret) {
    throw new Error("Missing PESAPAL_CONSUMER_KEY/PESAPAL_CONSUMER_SECRET");
  }
  return { baseUrl: BASE_URLS[env], consumerKey, consumerSecret };
}

// Bearer token expires in 5 minutes — fetch a fresh one per operation.
export async function getToken(): Promise<string> {
  const { baseUrl, consumerKey, consumerSecret } = config();
  const res = await fetch(`${baseUrl}/api/Auth/RequestToken`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ consumer_key: consumerKey, consumer_secret: consumerSecret }),
  });
  const data = await res.json();
  if (!data.token) throw new Error(`PesaPal auth failed: ${JSON.stringify(data)}`);
  return data.token as string;
}

// Run once per environment; store the returned ipn_id as PESAPAL_IPN_ID.
export async function registerIpn(url: string): Promise<{ ipn_id: string }> {
  const { baseUrl } = config();
  const token = await getToken();
  const res = await fetch(`${baseUrl}/api/URLSetup/RegisterIPN`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ url, ipn_notification_type: "POST" }),
  });
  const data = await res.json();
  if (!data.ipn_id) throw new Error(`RegisterIPN failed: ${JSON.stringify(data)}`);
  return data;
}

export async function submitOrder(params: {
  merchantReference: string;   // your own order id
  amount: number;
  currency?: string;           // "UGX" by default — override per project
  callbackUrl: string;
  notificationId: string;      // PESAPAL_IPN_ID
  description: string;
  billingAddress: {
    email_address?: string; phone_number?: string;
    first_name?: string; last_name?: string; country_code?: string;
  };
}): Promise<{ order_tracking_id: string; merchant_reference: string; redirect_url: string }> {
  const { baseUrl } = config();
  const token = await getToken();
  const res = await fetch(`${baseUrl}/api/Transactions/SubmitOrderRequest`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      id: params.merchantReference,
      currency: params.currency ?? "UGX",
      amount: params.amount,
      description: params.description,
      callback_url: params.callbackUrl,
      notification_id: params.notificationId,
      billing_address: params.billingAddress,
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(`SubmitOrderRequest failed: ${JSON.stringify(data.error)}`);
  return data;
}

export async function getTransactionStatus(orderTrackingId: string): Promise<{
  payment_status_description: string; [key: string]: unknown;
}> {
  const { baseUrl } = config();
  const token = await getToken();
  const res = await fetch(
    `${baseUrl}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
    { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } },
  );
  return res.json();
}
```

### 5.3 The checkout flow, end to end

1. Customer submits checkout → your Server Action re-prices/re-validates
   everything **server-side** (never trust client-sent prices) and
   creates an order row (`payment_status = "pending"`) via your own DB
   function/transaction (see Section 6.3 for the stock-safe version).
2. Call `submitOrder({ merchantReference: order.id, amount: order.total,
   callbackUrl: `${siteUrl}/api/pesapal/callback`, notificationId:
   PESAPAL_IPN_ID, billingAddress: {...from the account/profile...} })`.
3. Store the returned `order_tracking_id` against your order row (a
   small RPC like `set_order_tracking_id(order_id, tracking_id)` scoped
   to `user_id = auth.uid()` keeps this from needing a general orders
   UPDATE policy open to customers).
4. `redirect(result.redirect_url)` — this sends the browser to PesaPal's
   hosted payment page. No card/mobile-money credentials ever touch your
   own server.
5. **Known, acceptable gap**: if `submitOrder` itself throws (network
   blip, PesaPal outage) *after* the order row already exists, don't
   lose the order — catch the error and redirect to the order page with
   an error flag (e.g. `?payment_error=1`) instead of throwing past the
   already-created order. The order sits at `payment_status: "pending"`
   with no tracking id; a real retry-payment flow is a reasonable
   later addition, not a must-have for v1.

### 5.4 Callback route (browser redirect back)

A plain route handler, no user session needed — PesaPal redirects the
customer's browser here after they finish on the hosted page:

```ts
// src/app/api/pesapal/callback/route.ts
export async function GET(request: NextRequest) {
  const orderTrackingId = request.nextUrl.searchParams.get("OrderTrackingId");
  const orderMerchantReference = request.nextUrl.searchParams.get("OrderMerchantReference");
  if (!orderTrackingId || !orderMerchantReference) {
    return NextResponse.redirect(new URL("/", siteUrl));
  }
  // Never trust the redirect alone — ask PesaPal directly what the status is.
  const status = await getTransactionStatus(orderTrackingId);
  await supabaseAdmin.from("orders")
    .update({ payment_status: mapStatus(status.payment_status_description) })
    .eq("id", orderMerchantReference);

  return NextResponse.redirect(new URL(`/order/${orderMerchantReference}?justPaid=1`, siteUrl));
}
```

The `?justPaid=1` marker is what lets the order-confirmation page safely
clear the cart exactly once (Section 6.4) — without it there's no clean
signal that this particular page load is "fresh from checkout" versus a
customer just revisiting their order history later.

### 5.5 IPN webhook (server-to-server — the real source of truth)

The callback above only fires if the customer's browser makes it back.
The **IPN webhook** is what PesaPal calls server-to-server regardless of
whether the customer closed the tab, so it's the actual source of truth
for payment status:

```ts
// src/app/api/pesapal/ipn/route.ts
async function handleIpn(orderTrackingId: string | null, orderMerchantReference: string | null) {
  if (!orderTrackingId || !orderMerchantReference) return;

  const { data: order } = await supabaseAdmin.from("orders")
    .select("*").eq("id", orderMerchantReference).maybeSingle();
  if (!order) return;

  // Idempotency guard — IPN can fire more than once; a completed order
  // never needs re-processing (and must never re-send a confirmation email).
  if (order.payment_status === "completed") return;

  const status = await getTransactionStatus(orderTrackingId);
  const paymentStatus = mapStatus(status.payment_status_description ?? "");

  await supabaseAdmin.from("orders")
    .update({ payment_status: paymentStatus, pesapal_transaction_id: orderTrackingId })
    .eq("id", orderMerchantReference);

  if (paymentStatus === "completed" || paymentStatus === "failed") {
    // fire the matching lifecycle email here — non-blocking, never throws
  }
}

// PesaPal always expects a 200, regardless of outcome — a non-200 triggers
// retry storms on their end. Log internally on error; don't fail the response.
export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  let orderTrackingId = searchParams.get("OrderTrackingId");
  let orderMerchantReference = searchParams.get("OrderMerchantReference");

  // Sandbox IPN payload shape is inconsistent — defensively also check the body.
  if (!orderTrackingId || !orderMerchantReference) {
    try {
      const body = await request.json();
      orderTrackingId ??= body.OrderTrackingId ?? body.order_tracking_id ?? null;
      orderMerchantReference ??= body.OrderMerchantReference ?? body.order_merchant_reference ?? null;
    } catch {}
  }

  await handleIpn(orderTrackingId, orderMerchantReference);
  return NextResponse.json({ status: "200", message: "Notification received" });
}

export async function GET(request: NextRequest) { return POST(request); } // PesaPal may use either verb
```

Both the callback and IPN routes use a **service-role Supabase client**
(`supabaseAdmin`) — there's no logged-in user on either request, so RLS
via `auth.uid()` can't apply here. This is one of the few legitimate uses
of a service-role client; don't reach for it elsewhere (see Section 7).

### 5.6 Local development can't receive the IPN webhook

`localhost` is unreachable from PesaPal's servers. Deploy early — even to
a throwaway Vercel preview — specifically to get a real public URL, then:

1. Set `NEXT_PUBLIC_SITE_URL` to that deployed URL.
2. Call `registerIpn(`${siteUrl}/api/pesapal/ipn`)` once (a small
   one-off script, or a temporary admin action) and store the returned
   `ipn_id` as `PESAPAL_IPN_ID` in the host's env vars.
3. Redeploy so the new env var is picked up, then run a full sandbox
   round-trip: place a sandbox payment, confirm the IPN fires,
   `payment_status` flips to `completed`, and `/admin/orders` reflects it.
4. If the deployed domain ever changes, **redo step 2** — the
   registered IPN URL doesn't update itself.

### 5.7 Digital goods: delivery is part of the payment flow

For digital products (ebooks, license keys, etc.), "fulfillment" often
needs to happen **inside `handleIpn`**, immediately once
`paymentStatus === "completed"` — e.g. generate a signed, time-limited
download URL or issue a license key. Treat it like the confirmation
email: idempotent (guarded by the same `payment_status === "completed"`
check), and logged if it fails so you can manually recover instead of
silently losing a paid order's fulfillment.

---

## 6. Cart & Checkout

### 6.1 Cart storage: client-only vs server-backed

A **client-only cart** (React context + `localStorage`, no server table)
is the right default for most small-to-medium stores:
- No auth required just to browse and add to cart.
- No server round-trip on every add/remove.
- Trade-off: cart doesn't follow the user across devices, and you must
  re-validate everything server-side at checkout anyway (see below) —
  which you'd have to do regardless of where the cart lives.

Go server-backed (a `cart_items` table) only if you have a concrete need
for cross-device cart sync or "abandoned cart" email recovery — don't
build it preemptively.

### 6.2 Never trust the client at checkout

The cart, wherever it lives, only ever sends `{product_id, qty}` pairs to
the server. The checkout endpoint must **re-fetch price and availability
from the database itself** and compute the total server-side. A client
that can edit `localStorage` or replay a modified request must never be
able to influence what they're charged.

### 6.3 Stock races (physical goods)

If you track `stock_quantity`, do the check-and-decrement **atomically**,
inside a single database transaction/function with a row lock — not as
"check stock in one query, then decrement in a second query" from
application code, which has a race window where two concurrent checkouts
on the last unit can both succeed. A Postgres function like this (called
via RPC, not raw client-side inserts) is the pattern:

```sql
-- Illustrative shape, not exact — the key ideas are:
-- SELECT ... FOR UPDATE to lock the row, verify stock, decrement,
-- and insert the order — all inside one transaction.
create or replace function create_order(...) returns orders
language plpgsql security definer as $$
declare
  product_row products%rowtype;
begin
  select * into product_row from products where id = ... for update;
  if product_row.stock_quantity < requested_qty then
    raise exception 'insufficient_stock';
  end if;
  update products set stock_quantity = stock_quantity - requested_qty where id = product_row.id;
  insert into orders (...) values (...) returning * into ...;
  return ...;
end;
$$;
```

Digital goods with unlimited "stock" (an ebook, a license you can issue
infinitely) skip this entirely — there's nothing to race over.

### 6.4 Clearing the cart

The cart must reset once an order is actually placed/paid — a
surprisingly easy thing to forget since a client-only cart has no natural
"this order is done" signal. The reliable pattern:

- Tag the **redirect destination** you control (the order-confirmation
  page, reached either via your webhook/callback flow or a fallback
  path) with a one-shot marker, e.g. `?justPaid=1`.
- A small client component on that page checks for the marker and clears
  the cart on mount, exactly once.
- **Don't** clear the cart on every visit to the order/confirmation page
  — customers revisit past orders (via order history) long after
  checkout, and wiping their *current, unrelated* in-progress cart on
  that visit would be a real regression. The one-shot marker is what
  prevents that: only the actual post-checkout redirect carries it.
- **Don't** clear the cart optimistically the instant "place order" is
  clicked, before you know the order succeeded — a validation failure
  (empty cart, missing address) would wipe a cart that was never
  actually ordered.

---

## 7. Authentication & Authorization

- Prefer **real accounts for both customers and the store owner/admin**
  over a guest-checkout + password-cookie-admin combo — it's a slightly
  higher-friction default but it means order history, RLS, and "who owns
  this row" all fall out of one consistent model (`auth.uid()`)
  instead of two different ad-hoc mechanisms.
- **Admin is a role flag, not a separate system.** A `profiles.role =
  'admin'` column on an ordinary auth account, promoted manually via SQL
  the first time. Don't build a separate admin-login system.
- **Authorization lives in the database (RLS), not just in app code.**
  App-level `if (!isAdmin) redirect(...)` checks are a UX nicety, not
  the security boundary — Server Actions/API routes are directly
  callable, so every write path needs its own RLS policy (or its own
  explicit role re-check) regardless of what the UI does.
- Keep any `SECURITY DEFINER` helper functions used inside RLS policies
  (e.g. an `is_admin()` check) in a **non-public schema** — putting them
  in `public` gets them auto-exposed as a callable API endpoint by
  Supabase's PostgREST layer, which is usually not intended. This is a
  real, easy-to-hit finding from Supabase's own security advisor — check
  for it after writing any such helper.
- Reserve a service-role/elevated client for genuinely session-less
  server code only (webhooks, scheduled jobs) — never use it for normal
  request-response reads/writes just to "skip" RLS. If you're reaching
  for the service-role client inside a normal user-facing action, that's
  usually a sign an RLS policy is missing, not a reason to bypass it.

---

## 8. Admin Panel — functionality checklist

A minimal but complete admin area needs:

- [ ] Product list (including inactive/unpublished items) with quick
      activate/deactivate and delete.
- [ ] Create/edit product form — including the admin-extensible category
      pattern from Section 4.
- [ ] Image upload per product, with:
  - Client- or server-side compression/resizing before upload (don't
    store untouched multi-MB phone photos).
  - **A known pitfall**: some storage SDKs corrupt binary uploads when
    handed a raw Node `Buffer` on certain serverless runtimes. If
    uploaded images come back blank/corrupted in production despite
    working locally, wrap the bytes in a `Blob` before calling upload —
    `new Blob([Uint8Array.from(buffer)], { type: contentType })` — rather
    than passing the Buffer directly.
  - A public bucket for product photos is usually fine (they're
    marketing material, not sensitive) — public bucket URLs bypass RLS
    entirely, so don't add a redundant `select` policy on
    `storage.objects` for it.
- [ ] Order list with status/payment-status filtering.
- [ ] Order detail with a fulfillment-status update control.
- [ ] Every mutating action (create/update/delete/status-change)
      independently re-verifies the caller is an admin server-side — see
      Section 7.
- [ ] **Every button that triggers a server action shows pending-state
      feedback** (disabled + "Saving…"/"Uploading…" text while in
      flight). This sounds cosmetic but was the single biggest
      real-world source of confusion in practice — without it, users
      genuinely can't tell if a click registered, and will re-click,
      assume it's broken, or report a bug that's actually just a
      missing loading state. A small reusable button component wrapping
      `useFormStatus()` (React) covers this everywhere with no
      per-form plumbing.
- [ ] Distinct, action-specific success messages. If two different forms
      on the same page can each result in a generic "Saved!", users
      can't tell which one actually ran — give each action its own
      result state/message (e.g. `?saved=details` vs `?saved=photo`).
- [ ] File inputs restyled so the native "choose file" control is
      visually distinct from the "no file chosen" filename text next to
      it — the default browser styling makes them look like one
      undifferentiated gray blob, which reads as broken/unclear.
- [ ] Admin area reachable only by direct URL — don't add it to the
      public nav.

---

## 9. Email / Notifications

- Use a transactional email provider (Resend, Postmark, SES) — don't
  hand-roll SMTP.
- Wrap every send in a helper that **never throws** — a failed email
  (missing API key, provider outage, whatever) must never break
  checkout or an admin status update. Log a warning and move on.
- Trigger points, generic list: order placed, payment confirmed, payment
  failed, and one per fulfillment-status change your lifecycle has
  (processing, shipped/out-for-delivery, delivered/completed). For
  digital goods this collapses to far fewer triggers (placed, payment
  confirmed + delivery link issued).
- If using a shared test-sending domain from your provider (e.g.
  Resend's shared sandbox domain), know upfront that most providers
  restrict those to only deliver to the account owner's own verified
  address — real customer emails typically need a verified custom
  domain before they'll actually land. Flag this explicitly rather than
  assuming test-domain sends will reach customers.
- On a serverless host with a function timeout, don't `await` the email
  send inline in the critical path if it's slow/unreliable — fire it
  off without blocking the response where the platform allows it.

---

## 10. SEO & Metadata

- Per-product metadata (`generateMetadata` in Next.js) built from the
  same data-fetching helper the page itself uses — one product lookup,
  reused for both content and metadata, not two separate queries.
- `metadataBase` set once in the root layout from an env var
  (`NEXT_PUBLIC_SITE_URL`) — the same var you'll also feed into payment
  callback URLs, so keep it as one single source of truth.
- Static metadata on every top-level page (home, catalog, legal pages).

---

## 11. Legal / Trust Pages

A real store needs these even at MVP scale — draft reasonable defaults,
then flag them for the business owner's actual sign-off since they're
business-policy decisions, not engineering ones:

- Refund/return policy (return window, non-returnable-once-opened or
  digital-goods-are-final-sale language, defective-item process).
- Terms of service.
- Privacy policy (especially once you're handling emails/phone numbers/
  addresses — most payment processors and ad platforms require one to
  even approve your account).
- A disclaimer page if your sector needs one (see Section 12).

---

## 12. Sector-Specific Content & Compliance Framing

**This is the section to get right before writing a single product
description**, and it's the most sector-dependent part of this whole
guide. Concretely, from the case study this guide is based on: a herbal/
traditional-goods store had to frame every product description as
*"traditionally used in [x] for [y]"* and explicitly never as *"treats /
cures / guarantees [outcome]"* — both to stay outside a medical-products
regulatory scope, and because "guaranteed outcome" language is a known
fraud-risk pattern that gets payment-processor and ad-platform accounts
flagged or shut down, independent of whether the claims are true.

The general principle: **identify your sector's regulatory or
platform-policy tripwires up front, write the rule down explicitly (with
concrete ✅/❌ example phrasing) as a standing instruction, and apply it
to every piece of product copy, not just the ones that feel obviously
risky.** Examples of tripwires by sector:

| Sector | Likely tripwire |
|---|---|
| Herbal/wellness/supplements | Medical/cure/guaranteed-outcome claims |
| Ebooks/courses | Copyright on cover art/excerpts, income-guarantee claims if "make money" niche |
| Financial products/advice | Investment-advice licensing, guaranteed-return claims |
| Age-restricted goods | Age verification at checkout, not just a copy disclaimer |
| Supplements/cosmetics | Country-specific labeling/ingredient-disclosure law |
| Digital downloads of others' content | Licensing/reseller rights you actually hold |

Write this rule into `CLAUDE.md` as a "read this before touching any
copy" section, the same way it should be read before touching schema —
it's cheap to state up front and expensive to discover via a frozen
payment-processor account later.

---

## 13. Design System

Pick these once, write them down, and don't let them drift per-page:

- **One typeface family for the whole app.** Vary weight for hierarchy,
  never mix in a second family.
- **A small, named color-token table** (background, primary accent,
  secondary/CTA accent, text, muted text — plus any effect-specific
  tokens like glass-panel fill/border if using a glassmorphism look),
  written down with hex values, not re-derived per component.
- **A stated visual direction in one sentence** ("light, airy, modern
  apothecary look" / "bold minimal editorial" / whatever) — this is what
  keeps a multi-session build from drifting into a different aesthetic
  every few weeks.
- **Named content-width buckets** rather than ad-hoc widths per page:
  wide grid/listing pages, medium mixed-content pages, narrow
  single-column form pages. Decide the pixel values once, reuse them.
- If a visual direction gets revised mid-project (it likely will once),
  write down explicitly what changed and why, so a future session
  doesn't revert it by accident while "fixing" something unrelated.

---

## 14. Site Structure — generic checklist

Adjust names for your sector, but the shape repeats:

- `/` — home: featured items, categories, one-line "what we are" statement
- `/shop` or `/catalog` — full listing, filterable by category, with search
- `/product/[id]` (or `/book/[id]`, `/item/[id]`...) — detail page
- `/cart` — review cart
- `/login`, `/signup` — auth (email confirmation on or off is a real
  decision — if off, make sure signup doesn't silently auto-login the
  user without an explicit login step; that's an easy accidental gap)
- `/account` — order history + profile
- `/checkout` — requires login (or guest info) — never client-priced
- hosted payment page — external redirect, not a local route
- `/order/[id]` — confirmation + status tracking
- `/about`, `/terms`, `/refund-policy`, `/disclaimer` (as relevant)
- `/admin` — owner-only, gated by role + RLS, not by nav visibility

---

## 15. Deployment

- Two services (host + database) plus your payment processor(s) is the
  target footprint — see Section 1.
- Decide up front whether deploys are git-integration-triggered or
  manual CLI pushes, and stick to it — mixing the two (some changes
  pushed via git, others via a manual deploy command) causes real
  "why isn't my change live" confusion later, since a plain commit does
  nothing under a manual-deploy setup.
- Deploy once, early, specifically to get a real public URL before you
  need it for payment webhook registration (Section 5.2) — don't leave
  this until the payment integration is "done" and discover then that
  webhooks were never reachable during development.
- Regenerate your database's generated TypeScript types every time the
  schema changes, before the next build — a new table/column that isn't
  reflected there will silently fail to type-check against `.from(...)`
  calls, or worse, type-check against stale shapes.
- Prefer free tiers where they exist; flag it explicitly if a planned
  feature would push the project onto a paid tier, so that's a decision
  the business owner makes deliberately, not a surprise bill.
- Never point a `live`/production payment mode at real transactions
  without an explicit, separate go-ahead.

---

## 16. Verification Checklist (run this before calling any phase "done")

- [ ] A non-admin account gets rejected/redirected on every admin route
      and every admin server action, not just hidden from admin nav.
- [ ] Checkout re-validates price and stock server-side — try to defeat
      it from the client (edit `localStorage`, replay a modified
      request) and confirm it's rejected.
- [ ] Two concurrent checkouts on the last unit of stock: confirm only
      one succeeds, not both (if you track finite stock at all).
- [ ] Full payment round-trip on a real sandbox transaction: place order
      → pay → webhook fires → `payment_status` flips → confirmation
      email arrives (or fails silently without breaking anything) →
      cart clears → admin sees the paid order.
- [ ] Image upload: confirm the uploaded file actually renders correctly
      after a real production deploy, not just locally (the
      Buffer-vs-Blob corruption pitfall in Section 8 is
      runtime-specific and can pass locally while failing in
      production).
- [ ] Every admin button shows visible pending/success/error feedback.
- [ ] Product copy has been checked against your sector's compliance
      framing rule (Section 12), not just spot-checked on a few
      obviously-sensitive items.
- [ ] Legal pages exist and are linked from the footer, even if the
      language is a placeholder pending business-owner sign-off.

---

## 17. Execution order

1. Resolve Section 0 against the user's idea (silently — state the
   resulting decisions back to them in a couple of sentences, don't ask
   them to fill anything in).
2. Draft a new `CLAUDE.md` for the project seeded from Sections 1–4 of
   this guide (stack, core binding decisions, data model,
   admin-extensible-lists pattern) with Section 0's resolved answers
   filling in the sector-specific parts — especially Section 12's
   compliance framing rule, written out explicitly and early, before any
   product copy gets written.
3. Build in roughly this order, each phase testable before the next
   depends on it:
   **schema + real product data → admin CRUD → checkout + payment
   integration (Section 5) → stock/fulfillment polish → email hooks →
   legal/SEO finishing touches → deploy + register the PesaPal IPN
   webhook + full sandbox round-trip test.**
4. Keep `CLAUDE.md` itself updated as decisions get made or revised
   during the build — it's what keeps a multi-week, multi-session build
   from re-litigating settled questions or drifting off an agreed
   design direction.
