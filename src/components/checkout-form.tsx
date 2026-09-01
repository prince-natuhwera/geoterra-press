"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";
import { checkout } from "@/lib/checkout-actions";
import { SubmitButton } from "@/components/submit-button";

export function CheckoutForm({
  defaultName,
  defaultEmail,
}: {
  defaultName: string;
  defaultEmail: string;
}) {
  const { items, total } = useCart();
  const [state, formAction] = useActionState(checkout, null);
  const hasHardcopy = items.some((i) => i.format === "hardcopy");

  if (items.length === 0) {
    return (
      <div className="skylight-card p-6 text-center">
        <p className="text-[#64748b]">Your cart is empty.</p>
        <Link href="/shop" className="btn-primary mt-4 inline-flex h-11 px-5 text-sm">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="skylight-card space-y-6 p-6 sm:p-8">
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(items.map((i) => ({ ebookId: i.ebookId, format: i.format })))}
      />

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      )}

      <div>
        <p className="eyebrow mb-3 w-fit">Order summary</p>
        <div className="space-y-2 rounded-xl bg-slate-50/70 p-4">
          {items.map((item) => (
            <div key={`${item.ebookId}-${item.format}`} className="flex justify-between text-sm text-[#334155]">
              <span>
                {item.title}
                {item.format === "hardcopy" ? " (hardcopy)" : ""}
              </span>
              <span className="font-medium">{formatPrice(item.price)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-black/5 pt-3 text-base font-bold text-[#0f172a]">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <p className="eyebrow w-fit">Your details</p>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="customerName">
            Full name
          </label>
          <input
            id="customerName"
            name="customerName"
            required
            defaultValue={defaultName}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="customerEmail">
            Email
          </label>
          <input
            id="customerEmail"
            name="customerEmail"
            type="email"
            required
            defaultValue={defaultEmail}
            className="input-field"
          />
        </div>
      </div>
      {hasHardcopy && (
        <div className="space-y-4 border-t border-black/5 pt-6">
          <div>
            <p className="eyebrow mb-2 w-fit">Delivery</p>
            <p className="text-sm text-[#64748b]">
              Your cart includes a printed hardcopy — we need a delivery address. It ships after
              payment is confirmed.
            </p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="customerPhone">
              Phone
            </label>
            <input
        id="customerPhone"
        name="customerPhone"
        type="tel"
        inputMode="tel"
        placeholder="0771234567"
        required
        className="input-field"
      />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="shippingAddress">
              Delivery address
            </label>
            <input id="shippingAddress" name="shippingAddress" required className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="shippingCity">
              City
            </label>
            <input id="shippingCity" name="shippingCity" required className="input-field" />
          </div>
        </div>
      )}

      <SubmitButton pendingText="Redirecting to PesaPal…">Pay now</SubmitButton>
    </form>
  );
}
