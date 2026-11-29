import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { formatPrice } from "@/lib/format";
import { AdminHeader } from "@/components/admin/admin-nav";
import { PaymentChip, ShippingChip } from "@/components/admin/status";

const PAYMENT_FILTERS = ["all", "pending", "completed", "failed", "cancelled", "expired"] as const;

const PAGE_SIZE = 25;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string; page?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { payment, page: pageParam } = await searchParams;
  const activeFilter = PAYMENT_FILTERS.includes(payment as (typeof PAYMENT_FILTERS)[number])
    ? (payment as (typeof PAYMENT_FILTERS)[number])
    : "all";

  const page = Math.max(1, Number(pageParam) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("orders")
    .select(
      "id, customer_name, customer_email, total, payment_status, status, shipping_status, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (activeFilter !== "all") {
    query = query.eq("payment_status", activeFilter);
  }

  const { data: orders, count } = await query;
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (activeFilter !== "all") params.set("payment", activeFilter);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/admin/orders?${qs}` : "/admin/orders";
  };

  return (
    <div>
      <AdminHeader title="Orders" description="Every checkout, its payment status from PesaPal, and printed copies to post." />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {PAYMENT_FILTERS.map((f) => (
            <Link
              key={f}
              href={f === "all" ? "/admin/orders" : `/admin/orders?payment=${f}`}
              className={`pill capitalize ${activeFilter === f ? "pill-active" : ""}`}
            >
              {f}
            </Link>
          ))}
        </div>
          <a
            href={
              activeFilter === "all"
                ? "/admin/orders/export"
                : `/admin/orders/export?payment=${activeFilter}`
            }
            className="btn-secondary h-10 px-4 text-[13px]"
          >
            Export CSV
          </a>
      </div>

      <div className="admin-card overflow-x-auto">
        <table className="admin-table min-w-[720px]">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Shipping</th>
              <th>Placed</th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((order) => (
              <tr key={order.id}>
                <td>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-medium text-ink hover:text-accent"
                  >
                    {order.customer_name || order.customer_email || order.id.slice(0, 8)}
                  </Link>
                </td>
                <td>{formatPrice(order.total)}</td>
                <td>
                  <PaymentChip status={order.payment_status} />
                </td>
                <td className="capitalize">{order.status}</td>
                <td>
                  <ShippingChip status={order.shipping_status} />
                </td>
                <td className="whitespace-nowrap text-muted">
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
                <td colSpan={6} className="py-10! text-center text-muted">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted">
            Page {page} of {totalPages} ({count} order{count === 1 ? "" : "s"})
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className="btn-secondary h-10 px-4 text-[13px]">
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link href={pageHref(page + 1)} className="btn-secondary h-10 px-4 text-[13px]">
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
