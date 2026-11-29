-- When the emailed receipt went out. Set atomically before sending, so the
-- IPN webhook and the buyer's return can both settle an order without the
-- buyer getting two receipts. Also stores how PesaPal says they paid.
alter table public.orders
  add column if not exists receipt_sent_at timestamptz,
  add column if not exists payment_method text;
