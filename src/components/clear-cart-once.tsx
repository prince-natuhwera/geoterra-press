"use client";

import { useEffect } from "react";
import { useCart, type CartFormat } from "@/lib/cart-context";

type PaidItem = { ebookId: string; format: CartFormat };

export function ClearCartOnce({ items }: { items: PaidItem[] }) {
  const { removeItem } = useCart();

  useEffect(() => {
    // Only strip the lines that were just paid for — not the whole cart —
    // so items added in another tab/session during an in-flight payment
    // survive.
    items.forEach((item) => removeItem(item.ebookId, item.format));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
