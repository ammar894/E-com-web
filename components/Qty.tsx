"use client";

import { MAX_QTY } from "./CartProvider";

export default function Qty({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="qty" role="group" aria-label="Quantity">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="One less">−</button>
      <output>{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="One more">+</button>
    </div>
  );
}
