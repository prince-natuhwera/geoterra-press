-- 2026-11-28 — performance-advisor fixes on the new Supabase project.
-- No behaviour change: same access rules, cheaper to evaluate.

-- Covering indexes for foreign keys
create index if not exists ebooks_category_id_idx on public.ebooks (category_id);
create index if not exists entitlements_ebook_id_idx on public.entitlements (ebook_id);
create index if not exists entitlements_order_id_idx on public.entitlements (order_id);
create index if not exists orders_user_id_idx on public.orders (user_id);

-- Evaluate auth.uid() once per statement instead of once per row
alter policy "profiles_select_own_or_admin" on public.profiles
  using ((select auth.uid()) = id or (select private.is_admin()));
alter policy "profiles_update_own" on public.profiles
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id and role = 'customer');
alter policy "orders_select_own_or_admin" on public.orders
  using ((select auth.uid()) = user_id or (select private.is_admin()));
alter policy "orders_insert_own" on public.orders
  with check ((select auth.uid()) = user_id);
alter policy "orders_update_admin" on public.orders
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
alter policy "entitlements_select_own_or_admin" on public.entitlements
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- Split "for all" admin policies so SELECT has a single permissive policy
drop policy "categories_write_admin" on public.categories;
create policy "categories_insert_admin" on public.categories for insert
  with check ((select private.is_admin()));
create policy "categories_update_admin" on public.categories for update
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "categories_delete_admin" on public.categories for delete
  using ((select private.is_admin()));

drop policy "ebooks_write_admin" on public.ebooks;
alter policy "ebooks_select_active_or_admin" on public.ebooks
  using (active or (select private.is_admin()));
create policy "ebooks_insert_admin" on public.ebooks for insert
  with check ((select private.is_admin()));
create policy "ebooks_update_admin" on public.ebooks for update
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "ebooks_delete_admin" on public.ebooks for delete
  using ((select private.is_admin()));
