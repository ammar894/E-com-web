import StatusSelect from "@/components/admin/StatusSelect";
import { requireAdmin } from "@/lib/auth";
import { normalizePhone, rupees, whatsappLink } from "@/lib/shop";
import { getOrders, getLiveStore } from "@/lib/store";

const when = new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });

export default async function Orders() {
  await requireAdmin();
  const [orders, { settings }] = await Promise.all([getOrders(), getLiveStore()]);
  return (
    <>
      <h1>Orders</h1>
      {orders.length === 0 && <p className="empty">No orders yet. They&apos;ll appear here as customers check out.</p>}
      <ul className="orders">
        {orders.map((o) => (
          <li key={o.id} className="order">
            <div className="section-head">
              <div><h2>#{o.number}</h2><p className="muted">{when.format(new Date(o.createdAt))}</p></div>
              <StatusSelect id={o.id} number={o.number} status={o.status} />
            </div>
            <div className="two">
              <div>
                <p><strong>{o.customer.name}</strong></p>
                <p>{o.customer.address}, {o.customer.city}</p>
                {o.customer.notes && <p className="muted">Note: {o.customer.notes}</p>}
                <p>
                  <a href={`tel:+${normalizePhone(o.customer.phone)}`}>{o.customer.phone}</a>{" "}
                  <a target="_blank" rel="noopener noreferrer"
                    href={whatsappLink(normalizePhone(o.customer.phone), `Hello ${o.customer.name}, this is ${settings.storeName} about your order #${o.number}.`)}>WhatsApp</a>
                </p>
              </div>
              <div>
                {o.lines.map((l) => (
                  <p className="row" key={l.productId + l.size}><span>{l.qty} × {l.name}{l.size && `, ${l.size}`}</span><span>{rupees(l.price * l.qty)}</span></p>
                ))}
                <p className="row muted"><span>Delivery</span><span>{rupees(o.delivery)}</span></p>
                <p className="row strong"><span>Total</span><span>{rupees(o.total)}</span></p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
