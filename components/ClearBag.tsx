"use client";

import { useEffect } from "react";
import { useCart } from "./CartProvider";

/** Empties the bag once per order, so revisiting an old order page leaves a new bag alone. */
export default function ClearBag({ orderId }: { orderId: string }) {
  const { ready, clear } = useCart();
  useEffect(() => {
    if (!ready || localStorage.getItem("last-order") === orderId) return;
    localStorage.setItem("last-order", orderId);
    clear();
  }, [ready, clear, orderId]);
  return null;
}
