"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CatalogItem } from "@/lib/shop";

type Line = { id: string; size: string; qty: number };
type FullLine = Line & { product: CatalogItem };

type Cart = {
  ready: boolean;
  lines: FullLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (id: string, size: string, qty?: number) => void;
  setQty: (id: string, size: string, qty: number) => void;
  clear: () => void;
};

const KEY = "bag";
export const MAX_QTY = 10;
const CartContext = createContext<Cart | null>(null);

export function CartProvider({ catalog, children }: { catalog: CatalogItem[]; children: React.ReactNode }) {
  const [stored, setStored] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
        setStored(Array.isArray(saved) ? saved : []);
      } catch {
        setStored([]);
      }
    };
    read();
    setReady(true);
    // Keep other open tabs in step.
    const onStorage = (e: StorageEvent) => e.key === KEY && read();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const change = useCallback((fn: (lines: Line[]) => Line[]) => {
    setStored((prev) => {
      const next = fn(prev);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const add = useCallback((id: string, size: string, qty = 1) => {
    change((lines) => {
      const found = lines.find((l) => l.id === id && l.size === size);
      return found
        ? lines.map((l) => (l === found ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        : [...lines, { id, size, qty }];
    });
    setOpen(true);
  }, [change]);

  const setQty = useCallback((id: string, size: string, qty: number) => {
    change((lines) => lines.flatMap((l) =>
      l.id !== id || l.size !== size ? [l] : qty < 1 ? [] : [{ ...l, qty: Math.min(MAX_QTY, qty) }]));
  }, [change]);

  const clear = useCallback(() => change(() => []), [change]);

  const value = useMemo(() => {
    // Look products up live, so the bag always shows current names and prices.
    const lines = stored.flatMap((l) => {
      const product = catalog.find((c) => c.id === l.id);
      return product ? [{ ...l, product }] : [];
    });
    const available = lines.filter((l) => l.product.inStock);
    return {
      ready, lines, open, setOpen, add, setQty, clear,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: available.reduce((n, l) => n + l.qty * l.product.price, 0),
    };
  }, [stored, catalog, ready, open, add, setQty, clear]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart needs CartProvider");
  return cart;
}
