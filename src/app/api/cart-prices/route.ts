import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Current price, title and cover for the books in a cart, so the cart and
 * checkout always show what the buyer will actually be charged (checkout
 * re-reads prices server-side; this keeps the page honest about it).
 */
export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => UUID.test(id))
    .slice(0, 50);
  if (ids.length === 0) return NextResponse.json({ books: [] });

  const { data } = await createPublicClient()
    .from("ebooks")
    .select("id, title, price, cover_url, hardcopy_available, hardcopy_price, full_file_path")
    .eq("active", true)
    .in("id", ids);

  // Booleans only: storage paths never leave the server.
  const books = (data ?? []).map((b) => ({
    id: b.id,
    title: b.title,
    coverUrl: b.cover_url,
    ebookPrice: b.full_file_path ? b.price : null,
    hardcopyPrice: b.hardcopy_available ? b.hardcopy_price : null,
  }));

  return NextResponse.json({ books }, { headers: { "Cache-Control": "no-store" } });
}
