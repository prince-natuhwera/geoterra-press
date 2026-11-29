import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import Link from "next/link";
import { EbookForm } from "@/components/admin/ebook-form";
import { AdminHeader } from "@/components/admin/admin-nav";

export default async function EditEbookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const [{ data: ebook }, { data: categories }] = await Promise.all([
    supabase
      .from("ebooks")
      .select(
        "id, title, author, category_id, short_description, long_description, subtitle, contents, price, active, cover_url, preview_file_path, full_file_path, hardcopy_available, hardcopy_price",
      )
      .eq("id", id)
      .single(),
    supabase.from("categories").select("id, name").order("name"),
  ]);

  if (!ebook) notFound();

  return (
    <div>
      <Link href="/admin/ebooks" className="link mb-3 inline-block text-sm text-muted">
        ← All books
      </Link>
      <AdminHeader title={ebook.title} description="Edit the details, replace files, or change the price.">
        {ebook.active && (
          <Link href={`/book/${ebook.id}`} className="btn-secondary h-10 px-4 text-[13px]" target="_blank">
            View in shop
          </Link>
        )}
      </AdminHeader>
      <EbookForm
        mode="edit"
        categories={categories ?? []}
        defaults={{
          id: ebook.id,
          title: ebook.title,
          author: ebook.author,
          categoryId: ebook.category_id,
          shortDescription: ebook.short_description,
          longDescription: ebook.long_description,
          subtitle: ebook.subtitle,
          contents: ebook.contents,
          price: ebook.price,
          active: ebook.active,
          coverUrl: ebook.cover_url,
          hasPreview: !!ebook.preview_file_path,
          hasFull: !!ebook.full_file_path,
          hardcopyAvailable: ebook.hardcopy_available,
          hardcopyPrice: ebook.hardcopy_price,
        }}
      />
    </div>
  );
}
