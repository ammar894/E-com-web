"use client";

import { useCart } from "./CartProvider";

export default function QuickAdd({ id, name, sizes }: { id: string; name: string; sizes: string[] }) {
  const { add } = useCart();
  return (
    <div className="quick" role="group" aria-label={`Add ${name} to bag`}>
      {sizes.length ? (
        <>
          <span>Add size</span>
          {sizes.map((s) => <button key={s} type="button" onClick={() => add(id, s)}>{s}</button>)}
        </>
      ) : (
        <button type="button" onClick={() => add(id, "")}>Add to bag</button>
      )}
    </div>
  );
}
