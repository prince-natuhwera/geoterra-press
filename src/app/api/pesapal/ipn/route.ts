import { NextResponse, type NextRequest } from "next/server";
import { settleOrder } from "@/lib/pesapal/settle";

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

// PesaPal's server-to-server notification: the source of truth for payment.
// Settling is shared with the buyer's return (callback) so neither can skip
// granting the downloads when the other got there first.
export async function POST(request: NextRequest) {
  const { orderTrackingId, orderMerchantReference, orderNotificationType } = await readIds(request);

  if (!orderTrackingId || !orderMerchantReference) {
    return NextResponse.json({ error: "Missing tracking id or merchant reference" }, { status: 400 });
  }

  const result = await settleOrder(orderTrackingId, orderMerchantReference);
  if (result === "mismatch") {
    return NextResponse.json({ error: "Transaction does not match order" }, { status: 400 });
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
