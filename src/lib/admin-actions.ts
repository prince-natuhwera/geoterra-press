"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type Supa = SupabaseClient<Database>;

async function uploadFile(supabase: Supa, bucket: string, file: File) {
  const ext = file.name.split(".").pop() ?? "bin";
  const path = `${crypto.randomUUID()}.${ext}`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Wrap in a Blob — passing a raw Buffer/Uint8Array directly has corrupted
  // uploads on some serverless runtimes. See CLAUDE.md.
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, new Blob([bytes], { type: file.type }), { contentType: file.type });
  if (error) throw new Error(`Upload to ${bucket} failed: ${error.message}`);
  return path;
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
  const price = Number(formData.get("price"));
  if (!title || Number.isNaN(price) || price < 0) {
    return { error: "Title and a valid price are required." };
  }

  const hardcopyAvailable = formData.get("hardcopyAvailable") === "on";
  const hardcopyPrice = hardcopyAvailable ? Number(formData.get("hardcopyPrice")) : null;
  if (hardcopyAvailable && (Number.isNaN(hardcopyPrice) || (hardcopyPrice ?? -1) < 0)) {
    return { error: "A valid hardcopy price is required when the hardcopy edition is enabled." };
  }

  const coverFile = formData.get("cover") as File | null;
  const previewFile = formData.get("preview") as File | null;
  const fullFile = formData.get("full") as File | null;

  if (!previewFile?.size || !fullFile?.size) {
    return { error: "Both a preview PDF and the full PDF are required." };
  }

  try {
    const categoryId = await resolveCategoryId(supabase, formData);

    let coverUrl: string | null = null;
    if (coverFile?.size) {
      const path = await uploadFile(supabase, "covers", coverFile);
      coverUrl = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
    }

    const previewPath = await uploadFile(supabase, "previews", previewFile);
    const fullPath = await uploadFile(supabase, "ebooks-full", fullFile);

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
      active: formData.get("active") === "on",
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
  const price = Number(formData.get("price"));
  if (!id || !title || Number.isNaN(price) || price < 0) {
    return { error: "Title and a valid price are required." };
  }

  const hardcopyAvailable = formData.get("hardcopyAvailable") === "on";
  const hardcopyPrice = hardcopyAvailable ? Number(formData.get("hardcopyPrice")) : null;
  if (hardcopyAvailable && (Number.isNaN(hardcopyPrice) || (hardcopyPrice ?? -1) < 0)) {
    return { error: "A valid hardcopy price is required when the hardcopy edition is enabled." };
  }

  try {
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
      active: formData.get("active") === "on",
      hardcopy_available: hardcopyAvailable,
      hardcopy_price: hardcopyPrice,
    };

    const coverFile = formData.get("cover") as File | null;
    if (coverFile?.size) {
      const path = await uploadFile(supabase, "covers", coverFile);
      update.cover_url = supabase.storage.from("covers").getPublicUrl(path).data.publicUrl;
    }

    const previewFile = formData.get("preview") as File | null;
    if (previewFile?.size) {
      update.preview_file_path = await uploadFile(supabase, "previews", previewFile);
    }

    const fullFile = formData.get("full") as File | null;
    if (fullFile?.size) {
      update.full_file_path = await uploadFile(supabase, "ebooks-full", fullFile);
    }

    const { error } = await supabase.from("ebooks").update(update).eq("id", id);
    if (error) throw new Error(error.message);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update ebook." };
  }

  revalidatePath("/admin/ebooks");
  revalidatePath("/shop");
  revalidatePath("/", "layout");
  redirect("/admin/ebooks?saved=updated");
}

export async function toggleEbookActive(id: string, active: boolean) {
  const { supabase } = await requireAdmin();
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

  await supabase.from("ebooks").delete().eq("id", id);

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
