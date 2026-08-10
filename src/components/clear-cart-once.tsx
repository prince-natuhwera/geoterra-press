"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart-context";

export function ClearCartOnce({ when }: { when: boolean }) {
  const { clear } = useCart();

  useEffect(() => {
    if (when) clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [when]);

  return null;
}
