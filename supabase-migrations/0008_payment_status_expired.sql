-- The nightly job (/api/cron/expire-orders) and the admin "Expire" button set
-- abandoned orders to payment_status = 'expired', and the admin orders filter
-- and settleOrder() both know that state, but the original check constraint
-- from 0001 never allowed it: every such update failed with a check violation.
alter table public.orders drop constraint if exists orders_payment_status_check;
alter table public.orders
  add constraint orders_payment_status_check
  check (payment_status in ('pending', 'completed', 'failed', 'cancelled', 'expired'));
