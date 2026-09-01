"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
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
        <div
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
          style={{ background: "linear-gradient(135deg, rgba(34,211,238,0.15), rgba(139,92,246,0.15))" }}
        >
          <CartOutlineIcon />
        </div>
        <h1 className="text-2xl font-extrabold">Your cart is empty</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-[#64748b]">
          Browse the catalog and add a title — every book has a free sample you can read first.
        </p>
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
            <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              {item.coverUrl && (
                <Image src={item.coverUrl} alt={item.title} fill sizes="48px" className="object-cover" />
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
              aria-label={`Remove ${item.title} from cart`}
              title="Remove"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 hover:text-red-600"
            >
              <TrashIcon />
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

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z" />
    </svg>
  );
}

function CartOutlineIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.5 3h2l2.4 12.1a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6" />
    </svg>
  );
}
