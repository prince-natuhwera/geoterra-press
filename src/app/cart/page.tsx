import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { CartPageClient } from "@/components/cart-page-client";

export const metadata: Metadata = { title: "Your cart", robots: { index: false, follow: false } };

export default async function CartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let ownedEbookIds: string[] = [];
  if (user) {
    const { data: entitlements } = await supabase
      .from("entitlements")
      .select("ebook_id")
      .eq("user_id", user.id);
    ownedEbookIds = (entitlements ?? []).map((e) => e.ebook_id);
  }

  return <CartPageClient ownedEbookIds={ownedEbookIds} signedIn={!!user} />;
}
