"use client";

import { useCart } from "@/lib/cart-context";

export function CartCount() {
  const { items } = useCart();
  if (items.length === 0) return null;

  return (
    <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-medium text-white">
      <span className="sr-only">Items in cart: </span>
      {items.length}
    </span>
  );
}
