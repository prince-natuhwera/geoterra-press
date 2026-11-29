import { requireAdmin } from "@/lib/require-admin";
import { AddCategoryForm } from "@/components/admin/add-category-form";
import { CategoryRowActions } from "@/components/admin/category-row-actions";
import { AdminHeader } from "@/components/admin/admin-nav";

export default async function AdminCategoriesPage() {
  const { supabase } = await requireAdmin();

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return (
    <div>
      <AdminHeader title="Subjects" description="The groups books are filed under in the shop, the menu and the homepage." />

      <AddCategoryForm />

      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th className="text-right!">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(categories ?? []).map((category) => (
              <tr key={category.id} >
                <td className="font-medium text-ink">{category.name}</td>
                <td>
                  <CategoryRowActions id={category.id} name={category.name} />
                </td>
              </tr>
            ))}
            {(categories ?? []).length === 0 && (
              <tr>
                <td colSpan={2} className="py-10! text-center text-muted">
                  No subjects yet. Add your first one above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
