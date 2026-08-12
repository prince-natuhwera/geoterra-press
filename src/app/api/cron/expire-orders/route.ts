import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const STALE_AFTER_MS = 48 * 60 * 60 * 1000;

// Vercel Cron sends `Authorization: Bearer $CRON_SECRET` when that env var is
// set — reject anything else so this can't be triggered from outside to spam
// orders into "expired".
export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const cutoff = new Date(Date.now() - STALE_AFTER_MS).toISOString();

  // Orders where the customer started PesaPal checkout and never came back —
  // the IPN webhook will never fire for these. Expiring them keeps the admin
  // orders list and dashboard "pending" count meaningful.
  const { data, error } = await admin
    .from("orders")
    .update({ payment_status: "expired" })
    .eq("payment_status", "pending")
    .lt("created_at", cutoff)
    .select("id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ expired: data?.length ?? 0 });
}
