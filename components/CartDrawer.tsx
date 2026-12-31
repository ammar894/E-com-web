"use client";

import Image from "next/image";
import Link from "next/link";
import { rupees } from "@/lib/shop";
import { useCart } from "./CartProvider";
import Drawer from "./Drawer";
import Qty from "./Qty";

export default function CartDrawer() {
  const { lines, subtotal, open, setOpen, setQty } = useCart();
  const close = () => setOpen(false);
  return (
    <Drawer open={open} onClose={close} side="right" label="Your bag">
      {lines.length === 0 ? (
        <div className="empty">
          <p>Your bag is empty.</p>
          <Link className="btn" href="/shop" onClick={close}>See all clothes</Link>
        </div>
      ) : (
        <>
          <ul className="bag-lines">
            {lines.map(({ id, size, qty, product }) => (
              <li key={id + size} className="bag-line">
                <Image src={product.image} alt="" width={84} height={112} />
                <div>
                  <Link href={`/product/${product.slug}`} onClick={close}>{product.name}</Link>
                  {size && <p className="muted">Size {size}</p>}
                  {product.inStock ? <p>{rupees(product.price)}</p> : <p className="error">Sold out. Remove it to check out.</p>}
                  <div className="bag-actions">
                    <Qty value={qty} onChange={(n) => setQty(id, size, n)} />
                    <button type="button" className="text-btn" onClick={() => setQty(id, size, 0)}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="bag-foot">
            <p className="row strong"><span>Subtotal</span><span>{rupees(subtotal)}</span></p>
            <p className="muted">Delivery is added at checkout.</p>
            <Link className="btn wide" href="/checkout" onClick={close}>Check out</Link>
          </div>
        </>
      )}
    </Drawer>
  );
}
