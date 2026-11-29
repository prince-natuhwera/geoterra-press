import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { withNext } from "@/lib/safe-next";

/** The signed-in user, or a redirect to sign-in that comes back to `returnTo`. */
export async function requireUser(returnTo?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(withNext("/login", returnTo));

  return { supabase, user };
}
