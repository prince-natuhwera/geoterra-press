import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { formatPrice } from "@/lib/format";
import { AdminHeader } from "@/components/admin/admin-nav";
import { BookCover } from "@/components/book-cover";
import { PaymentChip } from "@/components/admin/status";

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

export default async function AdminHomePage() {
  const { supabase } = await requireAdmin();

  const [{ data: books }, { count: orderCount }, { count: pendingCount }, { data: completedOrders }, { data: recent }] =
    await Promise.all([
      supabase
        .from("ebooks")
        .select("id, title, author, active, cover_url, preview_file_path, full_file_path, categories(name)")
        .order("created_at", { ascending: false }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("payment_status", "pending"),
      supabase.from("orders").select("total, items").eq("payment_status", "completed"),
      supabase
        .from("orders")
        .select("id, customer_name, customer_email, total, payment_status, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const all = books ?? [];
  const onSale = all.filter((b) => b.active && b.full_file_path).length;
  const needsFiles = all.filter((b) => !b.full_file_path || !b.preview_file_path);
  const revenue = (completedOrders ?? []).reduce((sum, order) => sum + order.total, 0);

  const salesByEbook = new Map<string, { title: string; count: number }>();
  for (const order of completedOrders ?? []) {
    for (const item of (order.items as OrderItem[] | null) ?? []) {
      const existing = salesByEbook.get(item.ebookId);
      if (existing) existing.count += 1;
      else salesByEbook.set(item.ebookId, { title: item.title, count: 1 });
    }
  }
  const bestSellers = [...salesByEbook.values()].sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div>
      <AdminHeader title="Overview" description="Your books, sales and anything that needs attention.">
        <Link href="/admin/ebooks/new" className="btn-primary h-11 px-5">
          <PlusIcon />
          Add a book
        </Link>
      </AdminHeader>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Books on sale" value={`${onSale} of ${all.length}`} href="/admin/ebooks" />
        <Stat label="Revenue" value={formatPrice(revenue)} href="/admin/orders?payment=completed" />
        <Stat label="Orders" value={String(orderCount ?? 0)} href="/admin/orders" />
        <Stat label="Awaiting payment" value={String(pendingCount ?? 0)} href="/admin/orders?payment=pending" />
      </div>

      {needsFiles.length > 0 && (
        <section className="admin-card mt-6 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
            <div>
              <h2 className="text-[1.35rem]">Books waiting for files</h2>
              <p className="text-sm text-muted">
                A book can only be bought once its full PDF is uploaded. Add a sample so readers can try it first.
              </p>
            </div>
            <span className="status-chip status-missing">{needsFiles.length} to finish</span>
          </div>
          <ul>
            {needsFiles.slice(0, 8).map((b) => (
              <li key={b.id} className="flex items-center gap-4 border-b border-line px-6 py-3 last:border-0">
                <div className="w-9 shrink-0">
                  <BookCover title={b.title} category={b.categories?.name} coverUrl={b.cover_url} sizes="40px" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{b.title}</p>
                  <p className="text-[13px] text-muted">
                    {[!b.full_file_path && "full PDF", !b.preview_file_path && "free sample"].filter(Boolean).join(" and ")} missing
                  </p>
                </div>
                <Link href={`/admin/ebooks/${b.id}/edit#files`} className="btn-secondary h-9 shrink-0 px-4 text-[13px]">
                  Attach files
                </Link>
              </li>
            ))}
          </ul>
          {needsFiles.length > 8 && (
            <Link href="/admin/ebooks?files=missing" className="block border-t border-line px-6 py-3 text-sm font-medium text-ink hover:bg-surface/60">
              See all {needsFiles.length} →
            </Link>
          )}
        </section>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="admin-card p-6">
          <h2 className="text-[1.35rem]">Recent orders</h2>
          {(recent ?? []).length === 0 ? (
            <p className="mt-3 text-sm text-muted">No orders yet. They appear here as soon as someone checks out.</p>
          ) : (
            <ul className="mt-3">
              {(recent ?? []).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 border-b border-line py-3 text-sm last:border-0">
                  <Link href={`/admin/orders/${o.id}`} className="min-w-0 truncate font-medium text-ink hover:text-accent">
                    {o.customer_name || o.customer_email}
                  </Link>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="tabular-nums">{formatPrice(o.total)}</span>
                    <PaymentChip status={o.payment_status} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-card p-6">
          <h2 className="text-[1.35rem]">Best sellers</h2>
          {bestSellers.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No completed sales yet.</p>
          ) : (
            <ul className="mt-3">
              {bestSellers.map((item) => (
                <li key={item.title} className="flex items-center justify-between border-b border-line py-3 text-sm last:border-0">
                  <span className="text-ink">{item.title}</span>
                  <span className="text-muted">{item.count} sold</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <Link href={href} className="admin-card block p-5 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-line-strong">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-2 font-display text-[1.75rem] leading-none text-ink">{value}</p>
    </Link>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
