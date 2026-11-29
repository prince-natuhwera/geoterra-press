import { requireAdmin } from "@/lib/require-admin";
import { EbookForm } from "@/components/admin/ebook-form";
import { AdminHeader } from "@/components/admin/admin-nav";

export default async function NewEbookPage() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return (
    <div>
      <AdminHeader title="Add a book" description="Fill in the details, attach the PDFs, then publish when the full PDF is in." />
      <EbookForm mode="create" categories={categories ?? []} />
    </div>
  );
}
