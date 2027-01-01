import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ClearBag from "@/components/ClearBag";
import { WhatsAppIcon } from "@/components/icons";
import { rupees, whatsappLink } from "@/lib/shop";
import { getOrder, getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await connection(); // customer details: never saved as a prebuilt page
  const { id } = await params;
  const [order, { settings }] = await Promise.all([getOrder(id), getStore()]);
  if (!order) notFound();

  const message = [
    `Hello, I just placed order #${order.number}.`,
    ...order.lines.map((l) => `${l.qty} x ${l.name}${l.size ? ` (${l.size})` : ""}: ${rupees(l.price * l.qty)}`),
    `Total with delivery: ${rupees(order.total)}`,
    `Name: ${order.customer.name}`,
  ].join("\n");

  return (
    <div className="wrap page narrow">
      <ClearBag orderId={order.id} />
      <h1>Thank you, {order.customer.name.split(" ")[0]}</h1>
      <p>Order #{order.number} is placed. We&apos;ll contact you on {order.customer.phone} to confirm it.</p>
      <div className="summary">
        {order.lines.map((l) => (
          <p className="row" key={l.productId + l.size}>
            <span>{l.qty} × {l.name}{l.size && `, size ${l.size}`}</span><span>{rupees(l.price * l.qty)}</span>
          </p>
        ))}
        <p className="row"><span>Delivery</span><span>{order.delivery ? rupees(order.delivery) : "Free"}</span></p>
        <p className="row strong total"><span>To pay on delivery</span><span>{rupees(order.total)}</span></p>
      </div>
      <div className="hero-actions">
        <a className="btn" href={whatsappLink(settings.whatsapp, message)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Confirm on WhatsApp</a>
        <Link className="btn btn-line" href="/shop">Keep shopping</Link>
      </div>
    </div>
  );
}
