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
}: {
  ebookId: string;
  title: string;
  price: number;
  coverUrl: string | null;
  format?: CartFormat;
  alreadyOwned?: boolean;
}) {
  const { items, addItem } = useCart();
  const [added, setAdded] = useState(false);
  const inCart = added || items.some((i) => i.ebookId === ebookId && i.format === format);

  // "Already owned" only makes sense for the ebook — a hardcopy purchase
  // never grants a download entitlement, so it's never "already owned".
  if (alreadyOwned && format === "ebook") {
    return (
      <Link href="/account" className="btn-secondary h-12 px-6">
        Already purchased — go to your library
      </Link>
    );
  }

  if (inCart) {
    return (
      <Link href="/cart" className="btn-secondary h-12 px-6">
        In cart — view cart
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
      className="btn-primary h-12 px-6"
    >
      {format === "hardcopy" ? "Add hardcopy to cart" : "Add to cart"}
    </button>
  );
}
