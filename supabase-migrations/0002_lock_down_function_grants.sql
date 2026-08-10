-- handle_new_user is only ever meant to fire via the auth.users trigger,
-- never called directly over PostgREST.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- set_order_tracking_id is meant to be called by a logged-in customer
-- attaching a tracking id to their own order — anon should never call it.
revoke execute on function public.set_order_tracking_id(uuid, text) from public, anon;
grant execute on function public.set_order_tracking_id(uuid, text) to authenticated;
