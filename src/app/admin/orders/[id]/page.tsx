import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/require-admin";
import { formatPrice } from "@/lib/format";
import { OrderShippingActions } from "@/components/admin/order-shipping-actions";
import { ExpireOrderButton } from "@/components/admin/expire-order-button";

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: order } = await supabase.from("orders").select("*").eq("id", id).single();
  if (!order) notFound();

  const items = (order.items as OrderItem[] | null) ?? [];

  return (
    <div className="max-w-2xl">
      <Link href="/admin/orders" className="link mb-3 inline-block text-sm text-muted">
        ← All orders
      </Link>
      <AdminHeader title={`Order ${order.id.slice(0, 8)}`} />

      <div className="admin-card mb-5 space-y-2 p-6 text-sm">
        <Row label="Customer" value={order.customer_name || "—"} />
        <Row label="Email" value={order.customer_email || "—"} />
        <Row label="Phone" value={order.customer_phone || "—"} />
        <Row
          label="Placed"
          value={new Date(order.created_at).toLocaleString("en-UG")}
        />
        <div className="flex items-center justify-between border-b border-line py-1.5">
          <span className="text-muted">Payment status</span>
          <div className="flex items-center gap-3">
            <span className="capitalize">{order.payment_status}</span>
            {order.payment_status === "pending" && <ExpireOrderButton orderId={order.id} />}
          </div>
        </div>
        <Row label="Order status" value={order.status} capitalize />
        <Row label="PesaPal tracking id" value={order.pesapal_tracking_id || "—"} />
        <Row label="PesaPal transaction id" value={order.pesapal_transaction_id || "—"} />
      </div>

      {order.shipping_status !== "not_applicable" && (
        <div className="admin-card mb-5 space-y-2 p-6 text-sm">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="font-medium">Hardcopy delivery</h3>
            <OrderShippingActions orderId={order.id} shippingStatus={order.shipping_status} />
          </div>
          <Row label="Shipping status" value={order.shipping_status} capitalize />
          <Row label="Delivery address" value={order.shipping_address || "—"} />
          <Row label="City" value={order.shipping_city || "—"} />
        </div>
      )}

      <div className="admin-card p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th className="px-5 py-3">Item</th>
              <th className="px-5 py-3 text-right">Price</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-b border-line last:border-0">
                <td className="px-5 py-3">
                  {item.title}
                  {item.format === "hardcopy" && (
                    <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted">
                      Hardcopy
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">{formatPrice(item.price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="px-5 py-3 font-medium">Total</td>
              <td className="px-5 py-3 text-right font-medium">{formatPrice(order.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  capitalize,
}: {
  label: string;
  value: string;
  capitalize?: boolean;
}) {
  return (
    <div className="flex justify-between border-b border-line py-1.5 last:border-0">
      <span className="text-muted">{label}</span>
      <span className={capitalize ? "capitalize" : ""}>{value}</span>
    </div>
  );
}
