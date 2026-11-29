"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "@/lib/auth-actions";

type Me = { signedIn: boolean; isAdmin: boolean };

// Module-level cache so AccountNavLinks and AuthButton — two separate
// mount points in the header — share one /api/me request instead of firing
// it twice, and so client-side navigations within the same page load don't
// re-fetch. A full reload (sign-in/out both redirect) naturally resets it.
let cachedMe: Promise<Me> | null = null;
function fetchMe(): Promise<Me> {
  if (!cachedMe) {
    cachedMe = fetch("/api/me")
      .then((res) => res.json())
      .catch(() => ({ signedIn: false, isAdmin: false }));
  }
  return cachedMe;
}

function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    let active = true;
    fetchMe().then((data) => {
      if (active) setMe(data);
    });
    return () => {
      active = false;
    };
  }, []);
  return me;
}

export function AccountNavLinks({ linkClassName = "hover:text-ink" }: { linkClassName?: string }) {
  const me = useMe();
  if (!me?.signedIn) return null;

  return (
    <>
      <Link href="/account" className={linkClassName}>
        Account
      </Link>
      {me.isAdmin && (
        <Link href="/admin" className={linkClassName}>
          Admin
        </Link>
      )}
    </>
  );
}

export function AuthButton() {
  const me = useMe();

  if (!me) {
    return <span aria-hidden="true" className="h-10 w-24 animate-pulse rounded-full bg-surface" />;
  }

  if (me.signedIn) {
    return (
      <form action={signOut}>
        <button type="submit" className="btn-secondary h-10 px-4 text-sm">
          Sign out
        </button>
      </form>
    );
  }

  return (
    <Link href="/login" className="btn-secondary h-10 px-4 text-sm">
      Sign in
    </Link>
  );
}
