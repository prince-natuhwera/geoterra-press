"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountNavLinks, AuthButton } from "@/components/auth-nav";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { whatsappUrl } from "@/lib/whatsapp";
import type { NavSubject } from "@/components/main-nav";

const PAGES = [
  { href: "/shop", label: "All books" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function MobileMenu({ subjects }: { subjects: NavSubject[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        className="icon-btn"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" /> : <path d="M4 8h16M4 16h16" strokeLinecap="round" />}
        </svg>
      </button>

      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-[69px] z-40 overflow-y-auto bg-paper px-6 pb-10 pt-6"
          onClick={(e) => {
            // Close when a link inside the menu is followed.
            if ((e.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <form action="/shop" role="search" className="header-search header-search-lg" onSubmit={() => setOpen(false)}>
            <label htmlFor="mobile-search" className="sr-only">
              Search books
            </label>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4 4" />
            </svg>
            <input id="mobile-search" name="q" type="search" placeholder="Search by title, topic or tool" />
          </form>

          <nav className="mt-6 flex flex-col" aria-label="Mobile">
            {PAGES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="flex items-center justify-between border-b border-line py-4 font-display text-[1.75rem] leading-tight text-ink aria-[current=page]:text-accent"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-col py-2 text-lg [&_a]:border-b [&_a]:border-line [&_a]:py-3">
              <AccountNavLinks />
            </div>
          </nav>

          {subjects.length > 0 && (
            <div className="mt-6">
              <p className="label">Subjects</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {subjects.map((s) => (
                  <Link key={s.id} href={`/shop?category=${s.id}`} className="pill">
                    {s.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 grid gap-3 [&_.btn-primary]:w-full [&_.btn-secondary]:w-full [&_form]:w-full">
            <AuthButton />
            <a href={whatsappUrl("Hello GeoTerra Press, I have a question.")} target="_blank" rel="noopener noreferrer" className="btn-whatsapp h-12 w-full">
              <WhatsAppIcon size={20} />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
