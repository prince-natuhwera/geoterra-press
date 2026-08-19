import { NextResponse, type NextRequest } from "next/server";
import { getTransactionStatus, mapPesapalStatus, transactionMatchesOrder } from "@/lib/pesapal/client";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  const orderTrackingId = request.nextUrl.searchParams.get("OrderTrackingId");
  const orderMerchantReference = request.nextUrl.searchParams.get("OrderMerchantReference");

  if (!orderTrackingId || !orderMerchantReference) {
    return NextResponse.redirect(new URL("/", siteUrl));
  }

  // The IPN webhook is the real source of truth — this is a best-effort refresh
  // so the confirmation page can show up-to-date status right away.
  try {
    const status = await getTransactionStatus(orderTrackingId);
    const paymentStatus = mapPesapalStatus(status.payment_status_description ?? "");
    const admin = createAdminClient();

    const { data: order } = await admin
      .from("orders")
      .select("id, total, payment_status")
      .eq("id", orderMerchantReference)
      .single();

    // Same tracking-id/merchant-reference confusion risk as the IPN handler —
    // confirm PesaPal's own record pairs this tracking id with this order
    // before writing a payment status onto it.
    if (order && transactionMatchesOrder(status, order)) {
      // Never regress a completed order — the IPN webhook is the source of
      // truth and may have already completed this order before this
      // best-effort status refresh runs.
      const resolvedPaymentStatus =
        order.payment_status === "completed" ? "completed" : paymentStatus;
      await admin
        .from("orders")
        .update({
          payment_status: resolvedPaymentStatus,
          status: resolvedPaymentStatus === "completed" ? "completed" : "placed",
        })
        .eq("id", order.id);
    }
  } catch {
    // Ignore — the IPN webhook will still reconcile this order.
  }

  return NextResponse.redirect(
    new URL(`/order/${orderMerchantReference}?justPaid=1`, siteUrl),
  );
}
