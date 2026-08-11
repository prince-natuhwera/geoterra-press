import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { createAdminClient } from "@/lib/supabase/admin";

// Mints a signed URL for a file path already known to belong to a verified
// entitlement — use this when the caller already has the path (e.g. from a
// batch entitlements query) to avoid re-querying entitlements per item.
export async function signDownloadUrl(fullFilePath: string): Promise<string | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from("ebooks-full")
    .createSignedUrl(fullFilePath, 300);

  if (error) return null;
  return data.signedUrl;
}

// Verifies the entitlement using the caller's own RLS-scoped client (select-own
// policy), then mints the signed URL with the service-role client since regular
// users have no direct SELECT grant on the private ebooks-full bucket.
export async function getSignedDownloadUrl(
  supabase: SupabaseClient<Database>,
  userId: string,
  ebookId: string,
): Promise<string | null> {
  const { data: entitlement } = await supabase
    .from("entitlements")
    .select("ebooks(full_file_path)")
    .eq("user_id", userId)
    .eq("ebook_id", ebookId)
    .maybeSingle();

  const fullFilePath = entitlement?.ebooks?.full_file_path;
  if (!fullFilePath) return null;

  return signDownloadUrl(fullFilePath);
}
