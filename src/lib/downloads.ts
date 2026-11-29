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
    .select("ebook_id")
    .eq("user_id", userId)
    .eq("ebook_id", ebookId)
    .maybeSingle();
  if (!entitlement) return null;

  // Read the book with the service role: the public ebooks policy hides
  // unpublished titles, but a buyer keeps their download even if the book is
  // later taken off sale.
  const admin = createAdminClient();
  const { data: book } = await admin.from("ebooks").select("title, full_file_path").eq("id", ebookId).maybeSingle();
  if (!book?.full_file_path) return null;

  const { data, error } = await admin.storage
    .from("ebooks-full")
    .createSignedUrl(book.full_file_path, 120, { download: pdfName(book.title) });

  if (error) return null;
  return data.signedUrl;
}

/** The link a Download button points at: it mints a fresh URL on every click. */
export function downloadHref(ebookId: string) {
  return `/api/download/${ebookId}`;
}
