import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSignedDownloadUrl } from "@/lib/downloads";

// Download buttons point here rather than at a pre-signed storage URL, so the
// link works no matter how long the library page has been open.
export async function GET(request: NextRequest, { params }: { params: Promise<{ ebookId: string }> }) {
  const { ebookId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login?next=/account", request.url), 303);
  }

  const url = /^[0-9a-f-]{36}$/i.test(ebookId) ? await getSignedDownloadUrl(supabase, user.id, ebookId) : null;
  if (!url) {
    return NextResponse.redirect(new URL("/account?download=unavailable", request.url), 303);
  }

  const res = NextResponse.redirect(url, 303);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
