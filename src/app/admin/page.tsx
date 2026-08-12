import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { formatPrice } from "@/lib/format";

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

export default async function AdminHomePage() {
  const { supabase } = await requireAdmin();

  const [{ count: ebookCount }, { count: orderCount }, { count: pendingCount }, { data: completedOrders }] =
    await Promise.all([
      supabase.from("ebooks").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("payment_status", "pending"),
      supabase.from("orders").select("total, items").eq("payment_status", "completed"),
    ]);

  const revenue = (completedOrders ?? []).reduce((sum, order) => sum + order.total, 0);

  const salesByEbook = new Map<string, { title: string; count: number }>();
  for (const order of completedOrders ?? []) {
    const items = (order.items as OrderItem[] | null) ?? [];
    for (const item of items) {
      const existing = salesByEbook.get(item.ebookId);
      if (existing) {
        existing.count += 1;
      } else {
        salesByEbook.set(item.ebookId, { title: item.title, count: 1 });
      }
    }
  }
  const bestSellers = [...salesByEbook.values()].sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Ebooks" value={ebookCount ?? 0} href="/admin/ebooks" />
        <StatCard label="Total orders" value={orderCount ?? 0} href="/admin/orders" />
        <StatCard label="Pending payments" value={pendingCount ?? 0} href="/admin/orders" />
        <StatCard label="Revenue" value={formatPrice(revenue)} href="/admin/orders" />
      </div>

      <div className="skylight-card mt-6 p-6">
        <h3 className="mb-4 font-semibold">Best sellers</h3>
        {bestSellers.length === 0 ? (
          <p className="text-sm text-[#94a3b8]">No completed sales yet.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {bestSellers.map((item) => (
              <li key={item.title} className="flex items-center justify-between py-2 text-sm">
                <span>{item.title}</span>
                <span className="font-semibold text-[#64748b]">
                  {item.count} sold
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number | string;
  href: string;
}) {
  return (
    <Link href={href} className="skylight-card block p-6">
      <p className="text-sm text-[#64748b]">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-[#0f172a]">{value}</p>
    </Link>
  );
}
