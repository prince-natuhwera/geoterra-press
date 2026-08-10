import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";

export default async function AdminHomePage() {
  const { supabase } = await requireAdmin();

  const [{ count: ebookCount }, { count: orderCount }, { count: pendingCount }] =
    await Promise.all([
      supabase.from("ebooks").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("payment_status", "pending"),
    ]);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Ebooks" value={ebookCount ?? 0} href="/admin/ebooks" />
      <StatCard label="Total orders" value={orderCount ?? 0} href="/admin/orders" />
      <StatCard label="Pending payments" value={pendingCount ?? 0} href="/admin/orders" />
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="skylight-card block p-6">
      <p className="text-sm text-[#64748b]">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-[#0f172a]">{value}</p>
    </Link>
  );
}
