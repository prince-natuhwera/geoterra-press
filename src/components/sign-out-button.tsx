"use client";

import { useTransition } from "react";
import { endSession } from "@/lib/auth-actions";

/**
 * Signs out, then reloads onto the home page so every part of the page,
 * the header included, starts again as signed out.
 */
export function SignOutButton({ className = "", children = "Sign out" }: { className?: string; children?: React.ReactNode }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={() =>
        start(async () => {
          await endSession();
          // A full reload on purpose: it clears every signed-in view at once.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/");
        })
      }
    >
      {pending ? "Signing out…" : children}
    </button>
  );
}
