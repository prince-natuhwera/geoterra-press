import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { createAdminClient } from "@/lib/supabase/admin";

function pdfName(title: string) {
  const clean = title.replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, " ");
  return `${clean || "GeoTerra Press ebook"}.pdf`;
}

// Verifies the entitlement using the caller's own RLS-scoped client (select-own
// policy), then mints a short-lived signed URL with the service-role client,
// since regular users have no direct SELECT grant on the private ebooks-full
// bucket. Called at the moment the buyer clicks Download (see
// /api/download/[ebookId]), so the link never expires on an open page.
export async function getSignedDownloadUrl(
  supabase: SupabaseClient<Database>,
  userId: string,
  ebookId: string,
): Promise<string | null> {
  const { data: entitlement } = await supabase
    .from("entitlements")
    .select("ebooks(title, full_file_path)")
    .eq("user_id", userId)
    .eq("ebook_id", ebookId)
    .maybeSingle();

  const fullFilePath = entitlement?.ebooks?.full_file_path;
  if (!fullFilePath) return null;

  const { data, error } = await createAdminClient()
    .storage.from("ebooks-full")
    .createSignedUrl(fullFilePath, 120, { download: pdfName(entitlement.ebooks?.title ?? "") });

  if (error) return null;
  return data.signedUrl;
}

/** The link a Download button points at: it mints a fresh URL on every click. */
export function downloadHref(ebookId: string) {
  return `/api/download/${ebookId}`;
}
