import Link from "next/link";
import { requireAdmin } from "@/lib/require-admin";
import { formatPrice } from "@/lib/format";
import { EbookRowActions } from "@/components/admin/ebook-row-actions";
import { AdminHeader } from "@/components/admin/admin-nav";
import { BookCover } from "@/components/book-cover";

const SAVED_MESSAGES: Record<string, string> = {
  created: "Book added.",
  updated: "Changes saved.",
};

export default async function AdminEbooksPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; files?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { saved, files } = await searchParams;
  const onlyMissing = files === "missing";

  const { data } = await supabase
    .from("ebooks")
    .select("id, title, author, price, active, cover_url, preview_file_path, full_file_path, categories(name)")
    .order("created_at", { ascending: false });

  const all = data ?? [];
  const missingCount = all.filter((b) => !b.full_file_path || !b.preview_file_path).length;
  const ebooks = onlyMissing ? all.filter((b) => !b.full_file_path || !b.preview_file_path) : all;

  return (
    <div>
      <AdminHeader title="Books" description="Add a book, attach its PDFs and cover, set its price, and choose when it goes on sale.">
        <Link href="/admin/ebooks/new" className="btn-primary h-11 px-5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add a book
        </Link>
      </AdminHeader>

      {saved && SAVED_MESSAGES[saved] && (
        <p className="mb-5 flex items-center gap-2 rounded-xl border border-[#9cc7a6] bg-[#f3f8f2] px-4 py-3 text-sm text-[#1f6b3a]" role="status">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
          {SAVED_MESSAGES[saved]}
        </p>
      )}

      <nav aria-label="Filter books" className="segmented mb-5">
        <Link href="/admin/ebooks" aria-current={!onlyMissing ? "true" : undefined}>
          All books · {all.length}
        </Link>
        <Link href="/admin/ebooks?files=missing" aria-current={onlyMissing ? "true" : undefined}>
          Needs files · {missingCount}
        </Link>
      </nav>

      <div className="admin-card overflow-x-auto">
        <table className="admin-table min-w-[760px]">
          <thead>
            <tr>
              <th>Book</th>
              <th>Price</th>
              <th>Files</th>
              <th>Shop</th>
              <th className="text-right!">Actions</th>
            </tr>
          </thead>
          <tbody>
            {ebooks.map((ebook) => (
              <tr key={ebook.id}>
                <td>
                  <Link href={`/admin/ebooks/${ebook.id}/edit`} className="group flex items-center gap-4">
                    <div className="w-10 shrink-0">
                      <BookCover title={ebook.title} category={ebook.categories?.name} coverUrl={ebook.cover_url} sizes="40px" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-ink group-hover:text-accent">{ebook.title}</p>
                      <p className="text-[13px] text-muted">{ebook.categories?.name ?? "No subject"}</p>
                    </div>
                  </Link>
                </td>
                <td className="whitespace-nowrap tabular-nums">{formatPrice(ebook.price)}</td>
                <td>
                  <div className="flex flex-wrap gap-1.5">
                    <FileChip ok={!!ebook.full_file_path} label="Full PDF" />
                    <FileChip ok={!!ebook.preview_file_path} label="Sample" />
                    <FileChip ok={!!ebook.cover_url} label="Cover" optional />
                  </div>
                </td>
                <td>
                  {!ebook.active ? (
                    <span className="status-chip status-off">Hidden</span>
                  ) : ebook.full_file_path ? (
                    <span className="status-chip status-ok">On sale</span>
                  ) : (
                    <span className="status-chip status-warn">Coming soon</span>
                  )}
                </td>
                <td>
                  <EbookRowActions id={ebook.id} active={ebook.active} />
                </td>
              </tr>
            ))}
            {ebooks.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12! text-center text-muted">
                  {onlyMissing ? "Every book has its files. Nice." : "No books yet. Add your first one."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FileChip({ ok, label, optional }: { ok: boolean; label: string; optional?: boolean }) {
  return (
    <span className={`status-chip ${ok ? "status-ok" : optional ? "status-off" : "status-missing"}`} title={ok ? `${label} attached` : `${label} missing`}>
      {label}
    </span>
  );
}
