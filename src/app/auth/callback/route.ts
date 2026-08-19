import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Handles the redirect Supabase sends the browser to after an email link
// (password recovery today; signup confirmation if that's ever enabled) —
// exchanges the one-time `code` for a real session, then continues on to
// wherever the flow that sent the email wants to land.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const requestedNext = request.nextUrl.searchParams.get("next");
  const next = requestedNext?.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/account";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, siteUrl));
    }
  }

  return NextResponse.redirect(new URL("/login?resetError=1", siteUrl));
}
