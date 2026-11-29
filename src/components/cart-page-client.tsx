"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart, useSyncCartWithShop } from "@/lib/cart-context";
import { CartSyncNotice } from "@/components/cart-sync-notice";
import { formatPrice } from "@/lib/format";
import { BookCover } from "@/components/book-cover";
import { BuySteps } from "@/components/buy-steps";

export function CartPageClient({ ownedEbookIds, signedIn }: { ownedEbookIds: string[]; signedIn: boolean }) {
  const { items, removeItem, total } = useCart();
  const sync = useSyncCartWithShop();

  useEffect(() => {
    items.forEach((item) => {
      // Hardcopy purchases never grant a download entitlement, so an
      // already-owned ebook shouldn't strip a hardcopy line for the same book.
      if (item.format === "ebook" && ownedEbookIds.includes(item.ebookId)) {
        removeItem(item.ebookId, item.format);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, ownedEbookIds]);

  if (items.length === 0) {
    return (
      <div className="wrap flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <CartSyncNotice sync={sync} className="mb-8 max-w-lg text-left" />
        <span className="grid h-16 w-16 place-items-center rounded-full bg-surface text-muted">
          <CartOutlineIcon />
        </span>
        <h1 className="display-lg mt-6">Your cart is empty</h1>
        <p className="mx-auto mt-3 max-w-sm text-muted">
          Pick a book from the shop. Each book page lists its chapters, so you know what you are getting.
        </p>
        <Link href="/shop" className="btn-primary mt-8 h-12 px-7">
          Browse the books
        </Link>
      </div>
    );
  }

  const hasHardcopy = items.some((i) => i.format === "hardcopy");

  return (
    <div className="wrap pb-24 pt-10 lg:pt-14">
      <BuySteps current={0} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-lg">Your cart</h1>
        <Link href="/shop" className="link text-sm text-muted">
          Keep browsing
        </Link>
      </div>

      <CartSyncNotice sync={sync} className="mt-6 max-w-3xl" />

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <ul className="admin-card self-start overflow-hidden lg:col-span-8" aria-label="Books in your cart">
          {items.map((item) => (
            <li key={`${item.ebookId}-${item.format}`} className="line-item">
              <Link href={`/book/${item.ebookId}`} className="line-thumb" tabIndex={-1} aria-hidden="true">
                <BookCover title={item.title} coverUrl={item.coverUrl} sizes="52px" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/book/${item.ebookId}`} className="font-display text-[1.15rem] leading-snug text-ink">
                  <span className="link">{item.title}</span>
                </Link>
                <p className="mt-1 text-sm text-muted">
                  {item.format === "hardcopy" ? "Printed copy, posted to you" : "PDF ebook, instant download"}
                </p>
                <p className="mt-1.5 font-medium tabular-nums text-ink sm:hidden">{formatPrice(item.price)}</p>
              </div>
              <p className="hidden shrink-0 font-medium tabular-nums text-ink sm:block">{formatPrice(item.price)}</p>
              <button
                type="button"
                onClick={() => removeItem(item.ebookId, item.format)}
                aria-label={`Remove ${item.title} from your cart`}
                title="Remove"
                className="remove-btn"
              >
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>

        <aside className="lg:col-span-4">
          <div className="admin-card p-6 lg:sticky lg:top-24">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-muted">
                <dt>
                  {items.length} {items.length === 1 ? "item" : "items"}
                </dt>
                <dd className="tabular-nums">{formatPrice(total)}</dd>
              </div>
              {hasHardcopy && (
                <div className="flex justify-between text-muted">
                  <dt>Postage</dt>
                  <dd>Arranged after payment</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-medium text-ink">Total</dt>
                <dd className="font-display text-[1.75rem] leading-none tabular-nums text-ink">{formatPrice(total)}</dd>
              </div>
            </dl>
            <Link href="/checkout" className="btn-primary mt-6 h-12 w-full text-base">
              {signedIn ? "Go to checkout" : "Sign in and check out"}
            </Link>
            <p className="mt-4 text-[13px] leading-relaxed text-muted">
              {signedIn
                ? "You pay on PesaPal's secure page with mobile money or card."
                : "Your books are kept in your account, so you sign in or create one first. Your cart is saved."}
            </p>
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Ways to pay">
              {["MTN MoMo", "Airtel Money", "Visa", "Mastercard"].map((m) => (
                <li key={m} className="rounded-full border border-line px-2.5 py-1 text-[12px] text-muted">
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function CartOutlineIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.5 3h2l2.4 12.1a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6" />
    </svg>
  );
}
