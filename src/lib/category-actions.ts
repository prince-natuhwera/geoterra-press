"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/require-admin";

export async function createCategory(_prevState: unknown, formData: FormData) {
  const { supabase } = await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    return { error: "Category name is required." };
  }

  const { error } = await supabase.from("categories").insert({ name });
  if (error) {
    return { error: error.message.includes("duplicate") ? "That category already exists." : error.message };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  return { error: null };
}

export async function renameCategory(id: string, name: string) {
  const { supabase } = await requireAdmin();

  const trimmed = name.trim();
  if (!trimmed) return { error: "Category name is required." };

  const { error } = await supabase.from("categories").update({ name: trimmed }).eq("id", id);
  if (error) {
    return { error: error.message.includes("duplicate") ? "That category already exists." : error.message };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  return { error: null };
}

// Ebooks referencing this category have category_id set to null on delete
// (on delete set null, see supabase-migrations/0001_init.sql) — never blocked.
export async function deleteCategory(id: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { error: `Could not delete: ${error.message}` };
  revalidatePath("/admin/categories");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  return { error: null };
}
