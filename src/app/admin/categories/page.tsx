import { requireAdmin } from "@/lib/require-admin";
import { AddCategoryForm } from "@/components/admin/add-category-form";
import { CategoryRowActions } from "@/components/admin/category-row-actions";

export default async function AdminCategoriesPage() {
  const { supabase } = await requireAdmin();

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold">Categories</h2>
      </div>

      <AddCategoryForm />

      <div className="skylight-card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/5 text-left text-[#64748b]">
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(categories ?? []).map((category) => (
              <tr key={category.id} className="border-b border-black/5 last:border-0">
                <td className="px-5 py-3 font-medium text-[#0f172a]">{category.name}</td>
                <td className="px-5 py-3">
                  <CategoryRowActions id={category.id} name={category.name} />
                </td>
              </tr>
            ))}
            {(categories ?? []).length === 0 && (
              <tr>
                <td colSpan={2} className="px-5 py-8 text-center text-[#94a3b8]">
                  No categories yet. Add your first one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
