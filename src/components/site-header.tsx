import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth-actions";
import { CartCount } from "@/components/cart-count";
import { BrandMark } from "@/components/brand-mark";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    isAdmin = profile?.role === "admin";
  }

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-7xl px-4">
      <nav className="glass-nav flex items-center justify-between px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-[#0f172a]">
          <BrandMark size={30} />
          GeoTerra Press
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-[#64748b] md:flex">
          <Link href="/shop" className="hover:text-[#0f172a]">
            Shop
          </Link>
          <Link href="/contact" className="hover:text-[#0f172a]">
            Contact
          </Link>
          {user && (
            <Link href="/account" className="hover:text-[#0f172a]">
              Account
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="hover:text-[#0f172a]">
              Admin
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Link href="/cart" className="relative rounded-lg p-2 hover:bg-black/5" aria-label="Cart">
            <CartIcon />
            <CartCount />
          </Link>
          {user ? (
            <form action={signOut}>
              <button type="submit" className="btn-secondary h-10 px-4 text-sm">
                Sign out
              </button>
            </form>
          ) : (
            <Link href="/login" className="btn-primary h-10 px-4 text-sm">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.8">
      <circle cx="9" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.5 3h2l2.4 12.1a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6" />
    </svg>
  );
}
