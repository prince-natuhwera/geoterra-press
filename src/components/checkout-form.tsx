"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useCart, useSyncCartWithShop } from "@/lib/cart-context";
import { CartSyncNotice } from "@/components/cart-sync-notice";
import { formatPrice } from "@/lib/format";
import { checkout } from "@/lib/checkout-actions";
import { SubmitButton } from "@/components/submit-button";
import { BookCover } from "@/components/book-cover";
import { Notice } from "@/components/notice";

export function CheckoutForm({
  defaultName,
  defaultEmail,
}: {
  defaultName: string;
  defaultEmail: string;
}) {
  const { items, total } = useCart();
  const sync = useSyncCartWithShop();
  const [state, formAction] = useActionState(checkout, null);
  const hasHardcopy = items.some((i) => i.format === "hardcopy");

  if (items.length === 0) {
    return (
      <div className="admin-card mt-8 max-w-xl p-8">
        <p className="text-ink">Your cart is empty, so there is nothing to pay for.</p>
        <p className="mt-1 text-sm text-muted">If you just paid, your books are in your library.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/shop" className="btn-primary h-11 px-5">
            Browse the books
          </Link>
          <Link href="/account" className="btn-secondary h-11 px-5">
            Open your library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-8 grid gap-6 lg:grid-cols-12">
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(items.map((i) => ({ ebookId: i.ebookId, format: i.format })))}
      />

      <div className="space-y-6 lg:col-span-7">
        <CartSyncNotice sync={sync} />
        {state?.error && <Notice tone="error">{state.error}</Notice>}

        <section className="admin-card p-6 sm:p-8">
          <h2 className="text-[1.35rem]">Your details</h2>
          <p className="mt-1 text-sm text-muted">Your receipt goes to this email.</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="customerName">
                Full name
              </label>
              <input
                id="customerName"
                name="customerName"
                autoComplete="name"
                required
                defaultValue={defaultName}
                className="input-field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="customerEmail">
                Email
              </label>
              <input
                id="customerEmail"
                name="customerEmail"
                type="email"
                autoComplete="email"
                required
                defaultValue={defaultEmail}
                className="input-field"
              />
            </div>
          </div>
        </section>

        {hasHardcopy && (
          <section className="admin-card p-6 sm:p-8">
            <h2 className="text-[1.35rem]">Delivery</h2>
            <p className="mt-1 text-sm text-muted">
              Your cart has a printed copy. We post it after payment and call this number to arrange delivery.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="customerPhone">
                  Phone
                </label>
                <input
                  id="customerPhone"
                  name="customerPhone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="0771 234 567"
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="shippingAddress">
                  Delivery address
                </label>
                <input
                  id="shippingAddress"
                  name="shippingAddress"
                  autoComplete="street-address"
                  required
                  className="input-field"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="shippingCity">
                  Town or city
                </label>
                <input
                  id="shippingCity"
                  name="shippingCity"
                  autoComplete="address-level2"
                  required
                  className="input-field"
                />
              </div>
            </div>
          </section>
        )}
      </div>

      <aside className="lg:col-span-5">
        <div className="admin-card overflow-hidden lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between px-6 pt-6">
            <h2 className="text-[1.35rem]">Your order</h2>
            <Link href="/cart" className="link-accent text-sm">
              Edit cart
            </Link>
          </div>
          <ul className="mt-3">
            {items.map((item) => (
              <li key={`${item.ebookId}-${item.format}`} className="line-item py-3!">
                <span className="w-9 flex-none" aria-hidden="true">
                  <BookCover title={item.title} coverUrl={item.coverUrl} sizes="36px" />
                </span>
                <span className="min-w-0 flex-1 text-sm leading-snug text-ink">
                  {item.title}
                  <span className="block text-[13px] text-muted">
                    {item.format === "hardcopy" ? "Printed copy" : "PDF ebook"}
                  </span>
                </span>
                <span className="text-sm font-medium tabular-nums text-ink">{formatPrice(item.price)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line bg-surface/50 p-6">
            <div className="flex items-baseline justify-between">
              <span className="font-medium text-ink">Total</span>
              <span className="font-display text-[1.9rem] leading-none tabular-nums text-ink">{formatPrice(total)}</span>
            </div>
            <SubmitButton pendingText="Opening PesaPal…" className="mt-6 h-12 text-base">
              Pay {formatPrice(total)}
            </SubmitButton>
            <p className="mt-4 flex items-start gap-2 text-[13px] leading-relaxed text-muted">
              <LockIcon />
              You&apos;ll finish on PesaPal&apos;s secure page with MTN or Airtel mobile money, Visa or Mastercard,
              then come straight back here.
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}

function LockIcon() {
  return (
    <svg className="mt-0.5 flex-none" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="10.5" width="16" height="10.5" rx="2" />
      <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
    </svg>
  );
}
