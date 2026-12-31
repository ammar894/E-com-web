import Link from "next/link";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/components/CartProvider";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { WhatsAppIcon } from "@/components/icons";
import { CATEGORIES, priceOf, whatsappLink, type CatalogItem } from "@/lib/shop";
import { getStore } from "@/lib/store";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const { products, settings } = await getStore();
  const catalog: CatalogItem[] = products.map((p) => ({
    id: p.id, slug: p.slug, name: p.name, image: p.images[0], price: priceOf(p).price, inStock: p.inStock,
  }));
  const categories = CATEGORIES.map((c) => ({
    ...c, image: products.find((p) => p.category === c.slug && p.inStock)?.images[0],
  }));
  const topPercent = Math.max(0, ...products.map((p) => priceOf(p).percent));
  const chat = whatsappLink(settings.whatsapp, `Hello ${settings.storeName}, I have a question about your clothes.`);

  return (
    <CartProvider catalog={catalog}>
      <a className="skip" href="#main">Skip to content</a>
      {settings.saleActive && (
        <Link href="/shop?sale=1" className="announce">
          {settings.saleTitle}{topPercent > 0 && <>: up to {topPercent}% off</>} <span>Shop now</span>
        </Link>
      )}
      <Header storeName={settings.storeName} sale={settings.saleActive} categories={categories} />
      <main id="main">{children}</main>
      <Footer settings={settings} chat={chat} />
      <a className="wa-float" href={chat} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
        <WhatsAppIcon /><span>Chat with us</span>
      </a>
      <CartDrawer />
    </CartProvider>
  );
}
