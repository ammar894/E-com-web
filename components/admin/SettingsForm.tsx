"use client";

import { saveSettings } from "@/lib/actions";
import type { Settings } from "@/lib/shop";
import Field from "../Field";
import { useForm } from "../useForm";

export default function SettingsForm({ settings: s }: { settings: Settings }) {
  const { state, pending, ref, submit } = useForm(saveSettings);
  const e = state.errors ?? {};
  return (
    <form ref={ref} onSubmit={submit()} className="product-form" noValidate>
      <section className="stack">
        <h2>Shop</h2>
        <Field label="Shop name" name="storeName" defaultValue={s.storeName} error={e.storeName} />
        <Field label="WhatsApp number" name="whatsapp" type="tel" defaultValue={s.whatsapp && `+${s.whatsapp}`} placeholder="0300 1234567"
          error={e.whatsapp} hint="Every chat button on the site opens a chat with this number." />
        <Field label="Delivery fee (Rs.)" name="deliveryFee" inputMode="numeric" defaultValue={s.deliveryFee} error={e.deliveryFee} hint="Added once per order. Use 0 for free delivery." />
      </section>
      <section className="stack">
        <h2>Sale banner</h2>
        <label className="check"><input type="checkbox" name="saleActive" defaultChecked={s.saleActive} /> Show the sale banner</label>
        <Field label="Title" name="saleTitle" defaultValue={s.saleTitle} error={e.saleTitle} />
        <Field label="Text" name="saleText" textarea rows={2} defaultValue={s.saleText} hint="The “up to % off” figure is worked out from your discounted products." />
      </section>
      {state.message && <p className={state.ok ? "notice ok" : "error"} role="status">{state.message}</p>}
      <div className="form-foot"><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save settings"}</button></div>
    </form>
  );
}
