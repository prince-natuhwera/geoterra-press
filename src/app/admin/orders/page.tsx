import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { formatPrice } from "@/lib/format";

const PAYMENT_FILTERS = ["all", "pending", "completed", "failed", "cancelled"] as const;

function statusBadgeClass(status: string) {
  switch (status) {
    case "completed":
    case "delivered":
      return "bg-emerald-50 text-emerald-700";
    case "pending":
    case "shipped":
      return "bg-amber-50 text-amber-700";
    case "failed":
    case "cancelled":
      return "bg-red-50 text-red-600";
    default:
      return "bg-slate-100 text-slate-500";
  }
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { payment } = await searchParams;
  const activeFilter = PAYMENT_FILTERS.includes(payment as (typeof PAYMENT_FILTERS)[number])
    ? (payment as (typeof PAYMENT_FILTERS)[number])
    : "all";

  let query = supabase
    .from("orders")
    .select(
      "id, customer_name, customer_email, total, payment_status, status, shipping_status, created_at",
    )
    .order("created_at", { ascending: false });

  if (activeFilter !== "all") {
    query = query.eq("payment_status", activeFilter);
  }

  const { data: orders } = await query;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Orders</h2>
        <div className="flex flex-wrap gap-2">
          {PAYMENT_FILTERS.map((f) => (
            <Link
              key={f}
              href={f === "all" ? "/admin/orders" : `/admin/orders?payment=${f}`}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                activeFilter === f
                  ? "bg-[#0ea5e9] text-white"
                  : "bg-slate-100 text-[#64748b] hover:bg-slate-200"
              }`}
            >
              {f}
            </Link>
          ))}
        </div>
      </div>

      <div className="skylight-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/5 text-left text-[#64748b]">
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Payment</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Shipping</th>
              <th className="px-5 py-3">Placed</th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((order) => (
              <tr key={order.id} className="border-b border-black/5 last:border-0">
                <td className="px-5 py-3">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-medium text-[#0f172a] hover:text-[#0ea5e9]"
                  >
                    {order.customer_name || order.customer_email || order.id.slice(0, 8)}
                  </Link>
                </td>
                <td className="px-5 py-3">{formatPrice(order.total)}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(order.payment_status)}`}
                  >
                    {order.payment_status}
                  </span>
                </td>
                <td className="px-5 py-3 capitalize">{order.status}</td>
                <td className="px-5 py-3">
                  {order.shipping_status === "not_applicable" ? (
                    <span className="text-[#94a3b8]">—</span>
                  ) : (
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(order.shipping_status)}`}
                    >
                      {order.shipping_status}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-[#64748b]">
                  {new Date(order.created_at).toLocaleDateString("en-UG", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </td>
              </tr>
            ))}
            {(orders ?? []).length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-[#94a3b8]">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
