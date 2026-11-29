"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";

type Me = { signedIn: boolean; isAdmin: boolean; name?: string | null; email?: string | null };

// One /api/me request per page, shared by every header component that asks.
// Keyed by path: sign-in, sign-up and sign-out all end in a client-side
// redirect (no full reload), so the header must re-check on each navigation
// or it keeps showing the old signed-in state.
let cached: { path: string; me: Promise<Me> } | null = null;
function fetchMe(path: string): Promise<Me> {
  if (cached?.path !== path) {
    cached = {
      path,
      me: fetch("/api/me", { cache: "no-store" })
        .then((res) => res.json())
        .catch(() => ({ signedIn: false, isAdmin: false })),
    };
  }
  return cached.me;
}

function useMe() {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let active = true;
    fetchMe(pathname).then((data) => {
      if (active) setMe(data);
    });
    return () => {
      active = false;
    };
  }, [pathname]);
  return me;
}

function initials(me: Me) {
  const source = me.name?.trim() || me.email || "?";
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (me.name ? (parts[1]?.[0] ?? "") : "")).toUpperCase() || "?";
}

function Avatar({ me, size = 34 }: { me: Me; size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full bg-ink font-medium text-inv-ink"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      aria-hidden="true"
    >
      {initials(me)}
    </span>
  );
}

/** Library and Admin links, for the mobile menu. */
export function AccountNavLinks({ linkClassName = "hover:text-ink" }: { linkClassName?: string }) {
  const me = useMe();
  if (!me?.signedIn) return null;

  return (
    <>
      <Link href="/account" className={linkClassName}>
        Your library
      </Link>
      {me.isAdmin && (
        <Link href="/admin" className={linkClassName}>
          Admin
        </Link>
      )}
    </>
  );
}

/** Header: Sign in when signed out; an account menu (initials) when signed in. */
export function AuthButton() {
  const me = useMe();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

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

  if (!me) {
    return <span aria-hidden="true" className="block h-10 w-24 animate-pulse rounded-full bg-surface" />;
  }

  if (!me.signedIn) {
    return (
      <Link href="/login" className="btn-secondary h-10 px-4 text-sm">
        Sign in
      </Link>
    );
  }

  const firstName = me.name?.trim().split(" ")[0];

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        className="account-btn"
        aria-expanded={open}
        aria-controls="account-menu"
        aria-label={`Your account${me.name ? `, ${me.name}` : ""}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar me={me} />
        {firstName && <span className="hidden max-w-[8rem] truncate text-[15px] text-ink xl:inline">{firstName}</span>}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`hidden text-muted transition-transform duration-200 xl:block ${open ? "rotate-180" : ""}`} aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div id="account-menu" className="nav-panel nav-panel-right">
          <div className="flex items-center gap-3 border-b border-line px-3.5 pb-3.5 pt-2">
            <Avatar me={me} size={40} />
            <div className="min-w-0">
              {me.name && <p className="truncate font-medium text-ink">{me.name}</p>}
              <p className="truncate text-[13px] text-muted">{me.email}</p>
            </div>
          </div>
          <ul className="mt-1.5 grid gap-0.5 text-[15px]">
            <li>
              <Link href="/account" className="nav-panel-item text-ink">
                Your library
              </Link>
            </li>
            <li>
              <Link href="/account#orders" className="nav-panel-item text-ink">
                Orders and receipts
              </Link>
            </li>
            <li>
              <Link href="/account#profile" className="nav-panel-item text-ink">
                Profile and password
              </Link>
            </li>
            {me.isAdmin && (
              <li>
                <Link href="/admin" className="nav-panel-item text-ink">
                  Admin
                </Link>
              </li>
            )}
          </ul>
          <div className="mt-1.5 border-t border-line pt-1.5">
            <SignOutButton className="nav-panel-item w-full text-left text-[15px] text-muted" />
          </div>
        </div>
      )}
    </div>
  );
}

/** Mobile menu footer: who is signed in and Sign out, or Sign in / Create account. */
export function MobileAuth() {
  const me = useMe();

  if (!me) return <span aria-hidden="true" className="block h-12 animate-pulse rounded-full bg-surface" />;

  if (!me.signedIn) {
    return (
      <>
        <Link href="/login" className="btn-primary h-12 w-full">
          Sign in
        </Link>
        <Link href="/signup" className="btn-secondary h-12 w-full">
          Create an account
        </Link>
      </>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-[14px] border border-line bg-[#fffdf9] p-3">
      <Avatar me={me} size={40} />
      <div className="min-w-0 flex-1">
        {me.name && <p className="truncate font-medium text-ink">{me.name}</p>}
        <p className="truncate text-[13px] text-muted">{me.email}</p>
      </div>
      <SignOutButton className="btn-secondary h-10 px-4 text-sm" />
    </div>
  );
}
