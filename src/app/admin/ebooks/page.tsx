import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { formatPrice } from "@/lib/format";
import { EbookRowActions } from "@/components/admin/ebook-row-actions";

const SAVED_MESSAGES: Record<string, string> = {
  created: "Ebook created.",
  updated: "Ebook updated.",
};

export default async function AdminEbooksPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { saved } = await searchParams;

  const { data: ebooks } = await supabase
    .from("ebooks")
    .select("id, title, price, active, cover_url")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-medium">Ebooks</h2>
        <Link href="/admin/ebooks/new" className="btn-primary h-10 px-4 text-sm">
          + New ebook
        </Link>
      </div>

      {saved && SAVED_MESSAGES[saved] && (
        <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {SAVED_MESSAGES[saved]}
        </p>
      )}

      <div className="skylight-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(ebooks ?? []).map((ebook) => (
              <tr key={ebook.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3">
                  <Link
                    href={`/admin/ebooks/${ebook.id}/edit`}
                    className="font-medium text-ink hover:text-accent"
                  >
                    {ebook.title}
                  </Link>
                </td>
                <td className="px-5 py-3">{formatPrice(ebook.price)}</td>
                <td className="px-5 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      ebook.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-surface text-muted"
                    }`}
                  >
                    {ebook.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <EbookRowActions id={ebook.id} active={ebook.active} />
                </td>
              </tr>
            ))}
            {(ebooks ?? []).length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-muted">
                  No ebooks yet. Create your first one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
