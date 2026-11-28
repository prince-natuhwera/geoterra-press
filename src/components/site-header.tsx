import Link from "next/link";
import { CartCount } from "@/components/cart-count";
import { BrandMark } from "@/components/brand-mark";
import { AccountNavLinks, AuthButton } from "@/components/auth-nav";
import { MobileMenu } from "@/components/mobile-menu";

const NAV = [
  { href: "/shop", label: "Books" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-[2px]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-inv-ink"
      >
        Skip to content
      </a>
      <nav className="wrap flex h-[68px] items-center justify-between gap-6" aria-label="Main">
        <Link href="/" className="flex items-center gap-2.5 text-ink">
          <BrandMark size={28} />
          <span className="font-display text-[1.35rem] leading-none tracking-[-0.01em]">
            GeoTerra Press
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-[15px] md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="link">
              {item.label}
            </Link>
          ))}
          <AccountNavLinks />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative flex h-11 w-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-surface"
            aria-label="Cart"
          >
            <CartIcon />
            <CartCount />
          </Link>
          <div className="hidden sm:block">
            <AuthButton />
          </div>
          <MobileMenu items={NAV} />
        </div>
      </nav>
    </header>
  );
}

function CartIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M5 7h14l-1.2 12.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 7Z" />
      <path d="M9 10V6a3 3 0 0 1 6 0v4" strokeLinecap="round" />
    </svg>
  );
}
