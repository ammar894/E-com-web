"use client";

import Image from "next/image";
import Link from "next/link";
import { placeOrder } from "@/lib/actions";
import { rupees } from "@/lib/shop";
import { useCart } from "./CartProvider";
import Field from "./Field";
import { useForm } from "./useForm";

export default function CheckoutForm({ deliveryFee }: { deliveryFee: number }) {
  const { ready, lines, subtotal } = useCart();
  const { state, pending, ref, submit } = useForm(placeOrder);
  const e = state.errors ?? {};

  if (!ready) return <p className="empty muted">Loading your bag…</p>;
  if (!lines.length) {
    return <div className="empty"><p>Your bag is empty.</p><Link className="btn" href="/shop">See all clothes</Link></div>;
  }
  return (
    <form ref={ref} className="checkout" noValidate
      onSubmit={submit((fd) => fd.set("cart", JSON.stringify(lines.map(({ id, size, qty }) => ({ id, size, qty })))))}>
      <div className="stack">
        <h2>Where should we send it?</h2>
        <Field label="Full name" name="name" autoComplete="name" error={e.name} />
        <Field label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" error={e.phone} hint="We'll call or message to confirm your order." />
        <Field label="City" name="city" autoComplete="address-level2" error={e.city} />
        <Field label="Address" name="address" textarea autoComplete="street-address" error={e.address} />
        <Field label="Notes (optional)" name="notes" textarea rows={2} placeholder="Landmark, preferred time, alterations" />
      </div>
      <aside className="summary">
        <h2>Your order</h2>
        <ul>
          {lines.map(({ id, size, qty, product }) => (
            <li key={id + size}>
              <Image src={product.image} alt="" width={56} height={74} />
              <div><p>{product.name}</p><p className="muted">{size && `Size ${size}, `}quantity {qty}</p>{!product.inStock && <p className="error">Sold out</p>}</div>
              <p>{rupees(product.price * qty)}</p>
            </li>
          ))}
        </ul>
        <p className="row"><span>Subtotal</span><span>{rupees(subtotal)}</span></p>
        <p className="row"><span>Delivery</span><span>{deliveryFee ? rupees(deliveryFee) : "Free"}</span></p>
        <p className="row strong total"><span>Total</span><span>{rupees(subtotal + deliveryFee)}</span></p>
        <p className="muted">Pay in cash when your order arrives.</p>
        {state.message && <p className="error" role="alert">{state.message}</p>}
        <button className="btn wide" disabled={pending}>{pending ? "Placing order…" : "Place order"}</button>
      </aside>
    </form>
  );
}
