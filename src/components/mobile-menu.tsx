"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AccountNavLinks, AuthButton } from "@/components/auth-nav";

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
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
        className="flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-surface"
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
          <nav className="flex flex-col" aria-label="Mobile">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-b border-line py-4 font-display text-[1.9rem] leading-tight text-ink"
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-col py-2 text-lg [&_a]:border-b [&_a]:border-line [&_a]:py-3">
              <AccountNavLinks />
            </div>
          </nav>
          <div className="mt-6 [&_.btn-primary]:w-full [&_.btn-secondary]:w-full [&_form]:w-full">
            <AuthButton />
          </div>
        </div>
      )}
    </div>
  );
}
