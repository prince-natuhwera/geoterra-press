"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { whatsappUrl } from "@/lib/whatsapp";

const INTERVAL_MS = 4000;
const GIVE_UP_AFTER_MS = 4 * 60 * 1000;

/**
 * While an order is pending, re-reads it from the server every few seconds so
 * the page turns into the download page as soon as PesaPal confirms payment.
 */
export function OrderStatusPoller({ orderRef }: { orderRef: string }) {
  const router = useRouter();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const started = Date.now();
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - started > GIVE_UP_AFTER_MS) {
        window.clearInterval(id);
        setTimedOut(true);
        return;
      }
      router.refresh();
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [router]);

  if (timedOut) {
    return (
      <p className="mt-4 text-sm text-muted">
        Still waiting. Mobile money can take a few minutes.{" "}
        <button type="button" className="link-accent" onClick={() => router.refresh()}>
          Check again
        </button>{" "}
        or{" "}
        <a
          className="link-accent"
          href={whatsappUrl(`Hello GeoTerra Press, my payment for order ${orderRef} is still pending.`)}
          target="_blank"
          rel="noopener noreferrer"
        >
          message us on WhatsApp
        </a>
        .
      </p>
    );
  }

  return (
    <p className="mt-4 flex items-center gap-2.5 text-sm text-muted" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      Checking with PesaPal. This page updates by itself, so keep it open.
    </p>
  );
}
