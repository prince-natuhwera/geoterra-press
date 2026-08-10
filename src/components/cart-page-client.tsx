"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";

export function CartPageClient({ ownedEbookIds }: { ownedEbookIds: string[] }) {
  const { items, removeItem, total } = useCart();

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
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
        <Link href="/shop" className="btn-primary mt-6 inline-flex h-12 px-6">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-extrabold">
        Your <span className="gradient-text">cart</span>
      </h1>

      <div className="skylight-card divide-y divide-black/5 p-0">
        {items.map((item) => (
          <div key={`${item.ebookId}-${item.format}`} className="flex items-center gap-4 p-4">
            <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              {item.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.coverUrl} alt={item.title} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-semibold">
                {item.title}
                {item.format === "hardcopy" && (
                  <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#64748b]">
                    Hardcopy
                  </span>
                )}
              </p>
              <p className="text-sm text-[#64748b]">{formatPrice(item.price)}</p>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.ebookId, item.format)}
              className="text-sm font-semibold text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-lg font-bold">Total: {formatPrice(total)}</p>
        <Link href="/checkout" className="btn-primary h-12 px-6">
          Checkout
        </Link>
      </div>
    </div>
  );
}
