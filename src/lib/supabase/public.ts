import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// For Server Components that only read public, RLS-open data (no per-user
// session needed) — e.g. active ebooks, categories. Unlike
// @/lib/supabase/server's createClient, this never touches cookies(), so
// pages that use only this client stay eligible for static rendering/ISR
// instead of being forced dynamic on every request.
export function createPublicClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
