"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart, type CartFormat } from "@/lib/cart-context";

export function AddToCartButton({
  ebookId,
  title,
  price,
  coverUrl,
  format = "ebook",
  alreadyOwned,
  className = "",
}: {
  ebookId: string;
  title: string;
  price: number;
  coverUrl: string | null;
  format?: CartFormat;
  alreadyOwned?: boolean;
  className?: string;
}) {
  const { items, addItem } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = added || items.some((i) => i.ebookId === ebookId && i.format === format);

  // "Already owned" only makes sense for the ebook — a hardcopy purchase
  // never grants a download entitlement, so it's never "already owned".
  if (alreadyOwned && format === "ebook") {
    return (
      <Link href="/account" className={`btn-secondary h-12 px-6 ${className}`}>
        In your library: download it
      </Link>
    );
  }

  if (inCart) {
    return (
      <Link href="/cart" className={`btn-primary h-12 px-6 ${className}`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
        In your cart: check out
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        addItem({ ebookId, format, title, price, coverUrl });
        setAdded(true);
      }}
      className={`btn-primary h-12 px-6 ${className}`}
    >
      {format === "hardcopy" ? "Add the printed copy" : "Buy the ebook"}
    </button>
  );
}
