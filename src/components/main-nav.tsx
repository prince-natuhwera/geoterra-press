"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountNavLinks } from "@/components/auth-nav";
import { SUBJECT_LINES } from "@/lib/subjects";

export type NavSubject = { id: string; name: string };

/** Desktop navigation: a Books menu listing the subjects, then About and Contact. */
export function MainNav({ subjects }: { subjects: NavSubject[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Close the menu on navigation, outside click and Escape.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const inBooks = pathname.startsWith("/shop") || pathname.startsWith("/book/");

  return (
    <div className="hidden items-center gap-1 text-[15px] md:flex">
      <div ref={wrapRef} className="relative">
        <button
          type="button"
          className="nav-link"
          aria-expanded={open}
          aria-controls="books-menu"
          data-active={inBooks || undefined}
          onClick={() => setOpen((v) => !v)}
        >
          Books
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {open && (
          <div id="books-menu" className="nav-panel">
            <ul className="grid gap-0.5">
              {subjects.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/shop?category=${s.id}`}
                    className="nav-panel-item"
                  >
                    <span className="block font-display text-[1.12rem] leading-tight text-ink">{s.name}</span>
                    {SUBJECT_LINES[s.name] && (
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted">{SUBJECT_LINES[s.name]}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/shop" className="group mt-2 flex items-center justify-between rounded-md bg-surface px-4 py-3 text-[14px] font-medium text-ink hover:bg-surface-2">
              Browse all books
              <svg className="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        )}
      </div>

      {[
        { href: "/about", label: "About" },
        { href: "/contact", label: "Contact" },
      ].map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="nav-link"
          aria-current={pathname === item.href ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
      <AccountNavLinks linkClassName="nav-link" />
    </div>
  );
}
