-- Hardcopy editions — 2026-08-11, Prince's explicit request. See CLAUDE.md
-- "Goods type" for the rationale. Physical fulfillment stays manual
-- (admin marks shipped/delivered); no courier/shipping API integration.

-- ─────────────────────────────────────────────────────────────
-- ebooks — admin-toggled hardcopy edition, independently priced
-- ─────────────────────────────────────────────────────────────
alter table public.ebooks
  add column hardcopy_available boolean not null default false,
  add column hardcopy_price numeric(12, 2);

alter table public.ebooks
  add constraint ebooks_hardcopy_price_required
  check (
    not hardcopy_available
    or (hardcopy_price is not null and hardcopy_price >= 0)
  );

-- ─────────────────────────────────────────────────────────────
-- orders — shipping details + fulfillment status for hardcopy
-- line items. Independent of the existing placed/completed digital
-- lifecycle: an order with no hardcopy lines stays 'not_applicable'.
-- ─────────────────────────────────────────────────────────────
alter table public.orders
  add column shipping_address text,
  add column shipping_city text,
  add column shipping_status text not null default 'not_applicable'
    check (shipping_status in ('not_applicable', 'pending', 'shipped', 'delivered'));
