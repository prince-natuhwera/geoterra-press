import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { getTransactionStatus, mapPesapalStatus, transactionMatchesOrder } from "@/lib/pesapal/client";
import { sendReceiptOnce } from "@/lib/receipt";

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

export type SettleResult = "settled" | "no_order" | "mismatch";

/**
 * Reads the payment's real status from PesaPal and writes it onto the order.
 * Both the IPN webhook and the buyer's return (callback) run this, in either
 * order and any number of times: a completed order is never downgraded, and
 * download entitlements are (re)granted on every run that sees it completed,
 * so whichever arrives first, the buyer always gets their books.
 */
export async function settleOrder(orderTrackingId: string, orderMerchantReference: string): Promise<SettleResult> {
  const status = await getTransactionStatus(orderTrackingId);
  const paymentStatus = mapPesapalStatus(status.payment_status_description ?? "");
  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("id, user_id, items, payment_status, total")
    .eq("id", orderMerchantReference)
    .single();

  if (!order) return "no_order";

  // The tracking id and merchant reference arrive as independent, caller-
  // supplied values — confirm PesaPal's own record pairs this tracking id
  // with this order (and amount) before crediting anything. Without this, a
  // paid tracking id for a cheap order could be replayed against another one.
  if (!transactionMatchesOrder(status, order)) return "mismatch";

  const completed = order.payment_status === "completed" || paymentStatus === "completed";
  // An order the nightly job expired stays expired while PesaPal still says
  // "pending"; only a real payment (or failure) moves it on.
  const next =
    completed ? "completed" : order.payment_status === "expired" && paymentStatus === "pending" ? "expired" : paymentStatus;

  await admin
    .from("orders")
    .update({
      payment_status: next,
      status: completed ? "completed" : "placed",
      pesapal_tracking_id: orderTrackingId,
      ...(typeof status.confirmation_code === "string" && status.confirmation_code
        ? { pesapal_transaction_id: status.confirmation_code }
        : {}),
      ...(typeof status.payment_method === "string" && status.payment_method
        ? { payment_method: status.payment_method }
        : {}),
    })
    .eq("id", order.id);

  if (completed) {
    // Hardcopy lines are a physical good, not a download — only ebook lines
    // grant an entitlement. Orders predating hardcopies have no `format`.
    const ebookItems = ((order.items as OrderItem[] | null) ?? []).filter(
      (item) => (item.format ?? "ebook") === "ebook",
    );
    if (ebookItems.length > 0) {
      const { error } = await admin.from("entitlements").upsert(
        ebookItems.map((item) => ({ user_id: order.user_id, ebook_id: item.ebookId, order_id: order.id })),
        { onConflict: "user_id,ebook_id", ignoreDuplicates: true },
      );
      if (error) throw new Error(`Could not grant downloads for order ${order.id}: ${error.message}`);
    }

    // After the downloads exist, so the email's link always works. A failed
    // email never undoes the payment; the next settle run retries it.
    try {
      await sendReceiptOnce(order.id);
    } catch (err) {
      console.error(err);
    }
  }

  return "settled";
}
