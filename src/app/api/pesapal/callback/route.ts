import { NextResponse, type NextRequest } from "next/server";
import { settleOrder } from "@/lib/pesapal/settle";

// Where PesaPal sends the buyer back after paying. Settles the order straight
// away (same code as the IPN webhook, including granting downloads) so the
// order page can show the download buttons without waiting for the webhook.
export async function GET(request: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  const orderTrackingId = request.nextUrl.searchParams.get("OrderTrackingId");
  const orderMerchantReference = request.nextUrl.searchParams.get("OrderMerchantReference");

  if (!orderTrackingId || !orderMerchantReference || !/^[0-9a-f-]{36}$/i.test(orderMerchantReference)) {
    return NextResponse.redirect(new URL("/", siteUrl));
  }

  try {
    await settleOrder(orderTrackingId, orderMerchantReference);
  } catch {
    // Ignore — the IPN webhook will still reconcile this order, and the
    // order page keeps checking while it is pending.
  }

  return NextResponse.redirect(new URL(`/order/${orderMerchantReference}?justPaid=1`, siteUrl));
}
