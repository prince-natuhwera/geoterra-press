"use client";

import { useCart } from "@/lib/cart-context";

export function CartCount() {
  const { items } = useCart();
  if (items.length === 0) return null;

  return (
    <span
      className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
      style={{ background: "#0ea5e9" }}
    >
      {items.length}
    </span>
  );
}
