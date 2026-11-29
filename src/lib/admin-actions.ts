"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type Supa = SupabaseClient<Database>;

// Files are uploaded from the browser straight to storage (see
// upload-actions.ts); the form only carries the stored path. Accept nothing
// but the shape prepareUpload() hands out, so a form can't point a book at
// some other object in the bucket.
const STORED_PATH = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|jpg|png|webp)$/;

function uploadedPath(formData: FormData, field: string): string | null {
  const value = String(formData.get(field) ?? "").trim();
  if (!value) return null;
  if (!STORED_PATH.test(value)) throw new Error("An uploaded file reference was not valid. Upload it again.");
  return value;
}

function coverPathFromUrl(url: string | null | undefined) {
  return url ? url.split("/").pop() ?? null : null;
}

// A price from the form: a finite, non-negative number. Number("") is 0, so an
// empty or missing field must be rejected before converting, or it saves free.
function parsePrice(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

// One chapter per line in the admin textarea.
function parseContents(formData: FormData): string[] {
  return String(formData.get("contents") ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

async function resolveCategoryId(supabase: Supa, formData: FormData): Promise<string | null> {
  const newCategory = String(formData.get("newCategory") ?? "").trim();
  if (newCategory) {
    const { data, error } = await supabase
      .from("categories")
      .upsert({ name: newCategory }, { onConflict: "name", ignoreDuplicates: false })
      .select("id")
      .single();
    if (error) throw new Error(`Category save failed: ${error.message}`);
    return data.id;
  }
  const existing = String(formData.get("categoryId") ?? "");
  return existing || null;
}

export async function createEbook(_prevState: unknown, formData: FormData) {
  const { supabase } = await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const price = parsePrice(formData.get("price"));
  if (!title || price == null) {
    return { error: "Title and a valid price are required." };
  }

  const hardcopyAvailable = formData.get("hardcopyAvailable") === "on";
  const hardcopyPrice = hardcopyAvailable ? parsePrice(formData.get("hardcopyPrice")) : null;
  if (hardcopyAvailable && hardcopyPrice == null) {
    return { error: "A valid hardcopy price is required when the hardcopy edition is enabled." };
  }

  const active = formData.get("active") === "on";

  try {
    const coverPath = uploadedPath(formData, "coverPath");
    const previewPath = uploadedPath(formData, "previewPath");
    const fullPath = uploadedPath(formData, "fullPath");
    if (active && !fullPath) {
      return { error: "Upload the full PDF before publishing. Untick Published to save it as a draft." };
    }

    const categoryId = await resolveCategoryId(supabase, formData);
    const coverUrl = coverPath ? supabase.storage.from("covers").getPublicUrl(coverPath).data.publicUrl : null;

    const { error } = await supabase.from("ebooks").insert({
      title,
      author: String(formData.get("author") ?? "").trim() || null,
      category_id: categoryId,
      short_description: String(formData.get("shortDescription") ?? "").trim() || null,
      long_description: String(formData.get("longDescription") ?? "").trim() || null,
      subtitle: String(formData.get("subtitle") ?? "").trim() || null,
      contents: parseContents(formData),
      price,
      cover_url: coverUrl,
      preview_file_path: previewPath,
      full_file_path: fullPath,
      active,
      hardcopy_available: hardcopyAvailable,
      hardcopy_price: hardcopyPrice,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to create ebook." };
  }

  revalidatePath("/admin/ebooks");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  redirect("/admin/ebooks?saved=created");
}

export async function updateEbook(_prevState: unknown, formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const price = parsePrice(formData.get("price"));
  if (!id || !title || price == null) {
    return { error: "Title and a valid price are required." };
  }

  const hardcopyAvailable = formData.get("hardcopyAvailable") === "on";
  const hardcopyPrice = hardcopyAvailable ? parsePrice(formData.get("hardcopyPrice")) : null;
  if (hardcopyAvailable && hardcopyPrice == null) {
    return { error: "A valid hardcopy price is required when the hardcopy edition is enabled." };
  }

  const active = formData.get("active") === "on";
  let replaced: { bucket: string; path: string }[] = [];

  try {
    const { data: current } = await supabase
      .from("ebooks")
      .select("cover_url, preview_file_path, full_file_path")
      .eq("id", id)
      .single();
    if (!current) return { error: "That ebook no longer exists." };

    const coverPath = uploadedPath(formData, "coverPath");
    const previewPath = uploadedPath(formData, "previewPath");
    const fullPath = uploadedPath(formData, "fullPath");
    if (active && !fullPath && !current.full_file_path) {
      return { error: "Upload the full PDF before publishing. Untick Published to keep it as a draft." };
    }

    const categoryId = await resolveCategoryId(supabase, formData);

    const update: Database["public"]["Tables"]["ebooks"]["Update"] = {
      title,
      author: String(formData.get("author") ?? "").trim() || null,
      category_id: categoryId,
      short_description: String(formData.get("shortDescription") ?? "").trim() || null,
      long_description: String(formData.get("longDescription") ?? "").trim() || null,
      subtitle: String(formData.get("subtitle") ?? "").trim() || null,
      contents: parseContents(formData),
      price,
      active,
      hardcopy_available: hardcopyAvailable,
      hardcopy_price: hardcopyPrice,
    };

    if (coverPath) {
      update.cover_url = supabase.storage.from("covers").getPublicUrl(coverPath).data.publicUrl;
      const old = coverPathFromUrl(current.cover_url);
      if (old) replaced.push({ bucket: "covers", path: old });
    }
    if (previewPath) {
      update.preview_file_path = previewPath;
      if (current.preview_file_path) replaced.push({ bucket: "previews", path: current.preview_file_path });
    }
    if (fullPath) {
      update.full_file_path = fullPath;
      if (current.full_file_path) replaced.push({ bucket: "ebooks-full", path: current.full_file_path });
    }

    const { error } = await supabase.from("ebooks").update(update).eq("id", id);
    if (error) {
      replaced = [];
      throw new Error(error.message);
    }
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update ebook." };
  }

  // The book now points at the new files; the old ones are unreachable.
  for (const { bucket, path } of replaced) {
    await supabase.storage.from(bucket).remove([path]);
  }

  revalidatePath("/admin/ebooks");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  redirect("/admin/ebooks?saved=updated");
}

export async function toggleEbookActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
  if (active) {
    const { data: book } = await supabase.from("ebooks").select("full_file_path").eq("id", id).single();
    if (!book?.full_file_path) return { error: "Upload the full PDF before publishing this book." };
  }
  const { error } = await supabase.from("ebooks").update({ active }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/ebooks");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  return { error: null };
}

export async function deleteEbook(id: string) {
  const { supabase } = await requireAdmin();

  // entitlements.ebook_id cascades on delete — hard-deleting an ebook that's
  // already been bought would silently revoke paying customers' access.
  // Deactivating (hides from the shop, keeps downloads working) is the safe
  // path once there's a sale on record.
  const { count } = await supabase
    .from("entitlements")
    .select("*", { count: "exact", head: true })
    .eq("ebook_id", id);

  if (count && count > 0) {
    return {
      error:
        "This ebook has already been purchased by at least one customer — deleting it would permanently revoke their download access. Deactivate it instead to remove it from the shop.",
    };
  }

  // A hardcopy-only sale never creates an entitlements row (it's a physical
  // good, not a download), so it would otherwise slip past the check above —
  // including one still mid-fulfillment. Block those too.
  const { count: hardcopyOrderCount } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("payment_status", "completed")
    .contains("items", [{ ebookId: id, format: "hardcopy" }]);

  if (hardcopyOrderCount && hardcopyOrderCount > 0) {
    return {
      error:
        "This ebook has a completed hardcopy order on record — deleting it would lose that sale's product record while the order may still be in fulfillment. Deactivate it instead to remove it from the shop.",
    };
  }

  const { data: ebook } = await supabase
    .from("ebooks")
    .select("cover_url, preview_file_path, full_file_path")
    .eq("id", id)
    .single();

  const { error: deleteError } = await supabase.from("ebooks").delete().eq("id", id);
  if (deleteError) return { error: `Could not delete: ${deleteError.message}` };

  if (ebook?.cover_url) {
    const coverPath = ebook.cover_url.split("/").pop();
    if (coverPath) {
      await supabase.storage.from("covers").remove([coverPath]);
    }
  }
  if (ebook?.preview_file_path) {
    await supabase.storage.from("previews").remove([ebook.preview_file_path]);
  }
  if (ebook?.full_file_path) {
    await supabase.storage.from("ebooks-full").remove([ebook.full_file_path]);
  }

  revalidatePath("/admin/ebooks");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  return { error: null };
}

const SHIPPING_STATUSES = ["pending", "shipped", "delivered"] as const;

export async function updateOrderShipping(orderId: string, shippingStatus: string) {
  const { supabase } = await requireAdmin();
  if (!SHIPPING_STATUSES.includes(shippingStatus as (typeof SHIPPING_STATUSES)[number])) {
    return { error: "Invalid shipping status." };
  }
  const { error } = await supabase
    .from("orders")
    .update({ shipping_status: shippingStatus })
    .eq("id", orderId)
    .neq("shipping_status", "not_applicable");
  if (error) return { error: error.message };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { error: null };
}

export async function expireOrder(orderId: string) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase
    .from("orders")
    .update({ payment_status: "expired" })
    .eq("id", orderId)
    .eq("payment_status", "pending");
  if (error) return { error: error.message };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { error: null };
}
