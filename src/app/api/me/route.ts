import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const NO_STORE = { headers: { "Cache-Control": "private, no-store" } };

/** Who is signed in, for the header's account menu. */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ signedIn: false, isAdmin: false }, NO_STORE);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  return NextResponse.json(
    {
      signedIn: true,
      isAdmin: profile?.role === "admin",
      name: profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? null,
      email: user.email ?? null,
    },
    NO_STORE,
  );
}
