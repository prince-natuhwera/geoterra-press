import { requireAdmin } from "@/lib/require-admin";
import { EbookForm } from "@/components/admin/ebook-form";

export default async function NewEbookPage() {
  const { supabase } = await requireAdmin();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return (
    <div>
      <h2 className="mb-6 text-lg font-medium">New ebook</h2>
      <EbookForm mode="create" categories={categories ?? []} />
    </div>
  );
}
