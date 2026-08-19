import { NextResponse, type NextRequest } from "next/server";
import { getTransactionStatus, mapPesapalStatus, transactionMatchesOrder } from "@/lib/pesapal/client";
import { createAdminClient } from "@/lib/supabase/admin";

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

async function readIds(request: NextRequest) {
  let orderTrackingId = request.nextUrl.searchParams.get("OrderTrackingId");
  let orderMerchantReference = request.nextUrl.searchParams.get("OrderMerchantReference");
  let orderNotificationType = request.nextUrl.searchParams.get("OrderNotificationType") ?? "IPNCHANGE";

  if (!orderTrackingId || !orderMerchantReference) {
    try {
      const body = await request.json();
      orderTrackingId = orderTrackingId ?? body.OrderTrackingId;
      orderMerchantReference = orderMerchantReference ?? body.OrderMerchantReference;
      orderNotificationType = body.OrderNotificationType ?? orderNotificationType;
    } catch {
      // no JSON body — fall through with whatever query params gave us
    }
  }

  return { orderTrackingId, orderMerchantReference, orderNotificationType };
}

export async function POST(request: NextRequest) {
  const { orderTrackingId, orderMerchantReference, orderNotificationType } =
    await readIds(request);

  if (!orderTrackingId || !orderMerchantReference) {
    return NextResponse.json({ error: "Missing tracking id or merchant reference" }, { status: 400 });
  }

  const admin = createAdminClient();

  const status = await getTransactionStatus(orderTrackingId);
  const paymentStatus = mapPesapalStatus(status.payment_status_description ?? "");

  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, items, payment_status, total")
    .eq("id", orderMerchantReference)
    .single();

  // The tracking id and merchant reference arrive as independent, caller-
  // supplied values — confirm PesaPal's own record actually pairs this
  // tracking id with this order (and amount) before crediting anything.
  // Without this, a paid tracking id for a cheap order could be replayed
  // against a different, unpaid order to steal its entitlements.
  if (order && !transactionMatchesOrder(status, order)) {
    return NextResponse.json(
      { error: "Transaction does not match order" },
      { status: 400 },
    );
  }

  if (order) {
    const resolvedPaymentStatus =
      order.payment_status === "completed" ? "completed" : paymentStatus;
    await admin
      .from("orders")
      .update({
        payment_status: resolvedPaymentStatus,
        status: resolvedPaymentStatus === "completed" ? "completed" : "placed",
        pesapal_tracking_id: orderTrackingId,
        pesapal_transaction_id:
          typeof status.confirmation_code === "string" ? status.confirmation_code : null,
      })
      .eq("id", order.id);

    // Only the service-role IPN handler ever writes entitlements — customers
    // can never grant themselves access to a paid ebook.
    if (paymentStatus === "completed" && order.payment_status !== "completed") {
      const items = (order.items as OrderItem[] | null) ?? [];
      // Hardcopy line items are a physical good, not a download — only
      // ebook-format lines grant an entitlement. Orders predating the
      // hardcopy feature have no `format` at all, which means "ebook".
      const ebookItems = items.filter((item) => (item.format ?? "ebook") === "ebook");
      if (ebookItems.length > 0) {
        await admin.from("entitlements").upsert(
          ebookItems.map((item) => ({
            user_id: order.user_id,
            ebook_id: item.ebookId,
            order_id: order.id,
          })),
          { onConflict: "user_id,ebook_id", ignoreDuplicates: true },
        );
      }
    }
  }

  return NextResponse.json({
    orderNotificationType,
    orderTrackingId,
    orderMerchantReference,
    status: 200,
  });
}

export async function GET(request: NextRequest) {
  return POST(request);
}
