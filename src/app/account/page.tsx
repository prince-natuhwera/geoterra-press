import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { formatPrice } from "@/lib/format";
import { signDownloadUrl } from "@/lib/downloads";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

function statusBadgeClass(status: string) {
  switch (status) {
    case "completed":
      return "bg-emerald-50 text-emerald-700";
    case "pending":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-red-50 text-red-600";
  }
}

export default async function AccountPage() {
  const { supabase, user } = await requireUser();

  const [{ data: profile }, { data: entitlements }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).single(),
    supabase
      .from("entitlements")
      .select("ebook_id, ebooks(title, full_file_path)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("id, total, payment_status, status, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const library = await Promise.all(
    (entitlements ?? []).map(async (e) => ({
      ebookId: e.ebook_id,
      title: e.ebooks?.title ?? "Untitled",
      url: e.ebooks?.full_file_path ? await signDownloadUrl(e.ebooks.full_file_path) : null,
    })),
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-extrabold">
        <span className="gradient-text">Account</span>
      </h1>
      <p className="mb-10 text-[#64748b]">
        {profile?.full_name || user.email} · {user.email}
      </p>

      <h2 className="mb-4 text-lg font-bold">Your library</h2>
      <div className="skylight-card mb-10 divide-y divide-black/5 p-0">
        {library.length > 0 ? (
          library.map((book) => (
            <div key={book.ebookId} className="flex items-center justify-between p-4">
              <span>{book.title}</span>
              {book.url ? (
                <a href={book.url} className="btn-primary h-9 px-4 text-sm">
                  Download PDF
                </a>
              ) : (
                <span className="text-sm text-[#94a3b8]">Unavailable</span>
              )}
            </div>
          ))
        ) : (
          <p className="p-6 text-center text-[#94a3b8]">
            No purchases yet.{" "}
            <Link href="/shop" className="font-semibold text-[#0ea5e9] hover:underline">
              Browse the shop
            </Link>
            .
          </p>
        )}
      </div>

      <h2 className="mb-4 text-lg font-bold">Order history</h2>
      <div className="skylight-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/5 text-left text-[#64748b]">
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Payment</th>
              <th className="px-5 py-3">Placed</th>
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((order) => (
              <tr key={order.id} className="border-b border-black/5 last:border-0">
                <td className="px-5 py-3">
                  <Link
                    href={`/order/${order.id}`}
                    className="font-medium text-[#0f172a] hover:text-[#0ea5e9]"
                  >
                    {order.id.slice(0, 8)}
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
                <td colSpan={4} className="px-5 py-8 text-center text-[#94a3b8]">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
