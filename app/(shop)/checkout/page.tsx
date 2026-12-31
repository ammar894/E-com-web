import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function Checkout() {
  const { settings } = await getStore();
  return (
    <div className="wrap page">
      <h1>Checkout</h1>
      <CheckoutForm deliveryFee={settings.deliveryFee} />
    </div>
  );
}
