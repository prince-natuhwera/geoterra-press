-- Digital Era Books — initial schema

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────────────────────────
-- Helper schema for RLS-internal functions (kept out of `public`
-- so PostgREST never auto-exposes them as a callable API).
-- ─────────────────────────────────────────────────────────────
create schema if not exists private;

-- ─────────────────────────────────────────────────────────────
-- profiles
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- Must come after public.profiles exists — `language sql` functions are
-- validated against the schema at creation time, unlike plpgsql.
create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;

create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or private.is_admin());

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = 'customer');

-- Create a profile row automatically when a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- categories (admin-extensible lookup table — see CLAUDE.md)
-- ─────────────────────────────────────────────────────────────
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "categories_select_all"
  on public.categories for select
  using (true);

create policy "categories_write_admin"
  on public.categories for all
  using (private.is_admin())
  with check (private.is_admin());

-- ─────────────────────────────────────────────────────────────
-- ebooks (the "Product" table)
-- ─────────────────────────────────────────────────────────────
create table public.ebooks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  category_id uuid references public.categories(id) on delete set null,
  short_description text,
  long_description text,
  price numeric(12, 2) not null check (price >= 0),
  cover_url text,
  preview_file_path text,
  full_file_path text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.ebooks enable row level security;

create policy "ebooks_select_active_or_admin"
  on public.ebooks for select
  using (active or private.is_admin());

create policy "ebooks_write_admin"
  on public.ebooks for all
  using (private.is_admin())
  with check (private.is_admin());

-- ─────────────────────────────────────────────────────────────
-- orders
-- ─────────────────────────────────────────────────────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text,
  customer_email text,
  customer_phone text,
  items jsonb not null,
  total numeric(12, 2) not null check (total >= 0),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'completed', 'failed', 'cancelled')),
  status text not null default 'placed' check (status in ('placed', 'completed')),
  pesapal_tracking_id text,
  pesapal_transaction_id text,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "orders_select_own_or_admin"
  on public.orders for select
  using (auth.uid() = user_id or private.is_admin());

create policy "orders_insert_own"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "orders_update_admin"
  on public.orders for update
  using (private.is_admin())
  with check (private.is_admin());

-- Lets the checkout flow attach the PesaPal tracking id to its own
-- just-created order without a general customer-facing UPDATE policy.
create or replace function public.set_order_tracking_id(p_order_id uuid, p_tracking_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.orders
  set pesapal_tracking_id = p_tracking_id
  where id = p_order_id and user_id = auth.uid();
end;
$$;

-- ─────────────────────────────────────────────────────────────
-- entitlements — grants download access, created only by the
-- service-role IPN handler once payment is confirmed completed.
-- ─────────────────────────────────────────────────────────────
create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ebook_id uuid not null references public.ebooks(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, ebook_id)
);

alter table public.entitlements enable row level security;

create policy "entitlements_select_own_or_admin"
  on public.entitlements for select
  using (auth.uid() = user_id or private.is_admin());

-- No insert/update/delete policy for authenticated users — entitlements
-- are only ever written by the service-role IPN handler, which bypasses
-- RLS. This is intentional: a customer must never be able to grant
-- themselves a download.

-- ─────────────────────────────────────────────────────────────
-- Storage buckets
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values
  ('covers', 'covers', true),
  ('previews', 'previews', true),
  ('ebooks-full', 'ebooks-full', false)
on conflict (id) do nothing;

-- Only admins may write to any of these buckets. Reads on the two public
-- buckets bypass RLS entirely via their public URL; ebooks-full has no
-- select policy at all — it's only ever read via a service-role signed URL.
create policy "storage_admin_insert"
  on storage.objects for insert
  with check (bucket_id in ('covers', 'previews', 'ebooks-full') and private.is_admin());

create policy "storage_admin_update"
  on storage.objects for update
  using (bucket_id in ('covers', 'previews', 'ebooks-full') and private.is_admin());

create policy "storage_admin_delete"
  on storage.objects for delete
  using (bucket_id in ('covers', 'previews', 'ebooks-full') and private.is_admin());
