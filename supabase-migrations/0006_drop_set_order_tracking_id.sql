-- Checkout now writes pesapal_tracking_id with the service role, so this
-- SECURITY DEFINER function (callable by any signed-in user via
-- /rest/v1/rpc/set_order_tracking_id) is no longer needed.
drop function if exists public.set_order_tracking_id(uuid, text);
