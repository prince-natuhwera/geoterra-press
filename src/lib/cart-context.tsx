"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartFormat = "ebook" | "hardcopy";

export type CartItem = {
  ebookId: string;
  format: CartFormat;
  title: string;
  price: number;
  coverUrl: string | null;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (ebookId: string, format: CartFormat) => void;
  clear: () => void;
  total: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "digital-era-books:cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as (CartItem & { format?: CartFormat })[];
        // Older carts predate per-format line items — treat them as ebooks.
        setItems(parsed.map((item) => ({ ...item, format: item.format ?? "ebook" })));
      }
    } catch {
      // corrupted localStorage — start with an empty cart rather than throwing
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = (item: CartItem) => {
    setItems((prev) =>
      prev.some((i) => i.ebookId === item.ebookId && i.format === item.format)
        ? prev
        : [...prev, item],
    );
  };

  const removeItem = (ebookId: string, format: CartFormat) => {
    setItems((prev) => prev.filter((i) => !(i.ebookId === ebookId && i.format === format)));
  };

  const clear = () => setItems([]);

  const total = useMemo(() => items.reduce((sum, i) => sum + i.price, 0), [items]);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clear, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
