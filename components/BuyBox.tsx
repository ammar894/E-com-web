"use client";

import { useRef, useState } from "react";
import { priceOf, rupees, type Product } from "@/lib/shop";
import { useCart } from "./CartProvider";
import Qty from "./Qty";

export default function BuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [missing, setMissing] = useState(false);
  const sizesRef = useRef<HTMLFieldSetElement>(null);

  if (!product.inStock) return <p className="notice">This piece is sold out. Message us to ask when it will be back.</p>;

  const submit = () => {
    if (product.sizes.length && !size) {
      setMissing(true);
      sizesRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    add(product.id, size, qty);
  };

  return (
    <>
      {product.sizes.length > 0 && (
        <fieldset className="sizes" ref={sizesRef} data-missing={missing || undefined}>
          <legend>Size</legend>
          {product.sizes.map((s) => (
            <label key={s}>
              <input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setMissing(false); }} />
              <span>{s}</span>
            </label>
          ))}
          {missing && <p className="error" role="alert">Choose a size first.</p>}
        </fieldset>
      )}
      <div className="buy-row">
        <Qty value={qty} onChange={setQty} />
        <button type="button" className="btn wide" onClick={submit}>Add to bag</button>
      </div>
      <div className="buy-bar">
        <div><strong>{rupees(priceOf(product).price)}</strong><span className="muted">{size ? `Size ${size}` : product.sizes.length ? "No size chosen" : "Unstitched"}</span></div>
        <button type="button" className="btn" onClick={submit}>Add to bag</button>
      </div>
    </>
  );
}
