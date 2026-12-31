import Link from "next/link";
import { CATEGORIES, rupees, type Settings } from "@/lib/shop";
import { WhatsAppIcon } from "./icons";
import Logo from "./Logo";

export default function Footer({ settings, chat }: { settings: Settings; chat: string }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-lead">
            <Logo name={settings.storeName} />
            <p>Pakistani clothing for women, from everyday kurtas to wedding season.</p>
            <a className="btn btn-light" href={chat} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Ask on WhatsApp</a>
          </div>
          <nav aria-labelledby="f-shop">
            <h2 id="f-shop">Shop</h2>
            <Link href="/shop">All clothes</Link>
            {CATEGORIES.map((c) => <Link key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}</Link>)}
            {settings.saleActive && <Link href="/shop?sale=1">Sale</Link>}
          </nav>
          <div>
            <h2>Ordering</h2>
            <p>Pay in cash when it arrives.</p>
            <p>{settings.deliveryFee ? `Delivery is ${rupees(settings.deliveryFee)} per order.` : "Delivery is free."}</p>
            <p>We confirm every order by phone or message.</p>
          </div>
        </div>
        <p className="footer-word" aria-hidden style={{ "--letters": Math.max(6, settings.storeName.length) } as React.CSSProperties}>{settings.storeName}</p>
        <div className="footer-end">
          <span>© {new Date().getFullYear()} {settings.storeName}</span>
          <Link href="/credits">Photo credits</Link>
          <Link href="/admin">Shop owner sign in</Link>
        </div>
      </div>
    </footer>
  );
}
