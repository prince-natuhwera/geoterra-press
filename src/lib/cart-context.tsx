"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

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
const EMPTY_CART: CartItem[] = [];
const listeners = new Set<() => void>();

function parseCart(raw: string | null): CartItem[] {
  if (!raw) return EMPTY_CART;
  try {
    const parsed = JSON.parse(raw) as (CartItem & { format?: CartFormat })[];
    // Older carts predate per-format line items — treat them as ebooks.
    return parsed.map((item) => ({ ...item, format: item.format ?? "ebook" }));
  } catch {
    // corrupted localStorage — start with an empty cart rather than throwing
    return EMPTY_CART;
  }
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY);
}

function getServerSnapshot() {
  return null;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

// Read via useSyncExternalStore instead of hydrating in an effect: it's
// hydration-safe out of the box (falls back to getServerSnapshot on the
// server and during the first client render, then swaps in the real value)
// without the cascading setState-in-effect render the previous approach
// triggered.
function writeCart(items: CartItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo(() => parseCart(raw), [raw]);

  const addItem = (item: CartItem) => {
    const current = parseCart(getSnapshot());
    if (current.some((i) => i.ebookId === item.ebookId && i.format === item.format)) return;
    writeCart([...current, item]);
  };

  const removeItem = (ebookId: string, format: CartFormat) => {
    writeCart(parseCart(getSnapshot()).filter((i) => !(i.ebookId === ebookId && i.format === format)));
  };

  const clear = () => writeCart([]);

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
