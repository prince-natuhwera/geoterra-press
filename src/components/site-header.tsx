import Link from "next/link";
import { CartCount } from "@/components/cart-count";
import { BrandMark } from "@/components/brand-mark";
import { AccountNavLinks, AuthButton } from "@/components/auth-nav";

export function SiteHeader() {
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
          <AccountNavLinks />
        </div>

        <div className="flex items-center gap-3">
          <Link href="/cart" className="relative rounded-lg p-2 hover:bg-black/5" aria-label="Cart">
            <CartIcon />
            <CartCount />
          </Link>
          <AuthButton />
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
