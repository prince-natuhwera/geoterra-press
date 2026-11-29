import Link from "next/link";
import { CartCount } from "@/components/cart-count";
import { BrandMark } from "@/components/brand-mark";
import { AuthButton } from "@/components/auth-nav";
import { MobileMenu } from "@/components/mobile-menu";
import { MainNav } from "@/components/main-nav";
import { HeaderShell } from "@/components/header-shell";
import { createPublicClient } from "@/lib/supabase/public";
import { SUBJECT_ORDER } from "@/lib/subjects";

export async function SiteHeader() {
  const supabase = createPublicClient();
  const { data } = await supabase.from("categories").select("id, name").order("name");
  const subjects = [...(data ?? [])].sort((a, b) => {
    const ia = SUBJECT_ORDER.indexOf(a.name);
    const ib = SUBJECT_ORDER.indexOf(b.name);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <HeaderShell>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-inv-ink"
      >
        Skip to content
      </a>
      <nav className="wrap flex h-[68px] items-center gap-6" aria-label="Main">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-ink">
          <BrandMark size={28} />
          <span className="font-display text-[1.35rem] leading-none tracking-[-0.01em]">GeoTerra Press</span>
        </Link>

        <div className="md:ml-6">
          <MainNav subjects={subjects} />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <form action="/shop" role="search" className="header-search hidden lg:block">
            <label htmlFor="header-search" className="sr-only">
              Search books
            </label>
            <SearchIcon />
            <input id="header-search" name="q" type="search" placeholder="Search books" />
          </form>

          <Link href="/cart" className="icon-btn">
            <span className="relative">
              <CartIcon />
              <CartCount />
            </span>
            <span className="sr-only text-[15px] xl:not-sr-only xl:ml-1.5">Cart</span>
          </Link>
          <div className="hidden sm:block">
            <AuthButton />
          </div>
          <MobileMenu subjects={subjects} />
        </div>
      </nav>
    </HeaderShell>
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

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}
