import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import { WhatsAppIcon } from "@/components/icons";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { CATEGORIES, priceOf, whatsappLink } from "@/lib/shop";
import { getStore } from "@/lib/store";

const byNewest = (a: { createdAt: string }, b: { createdAt: string }) => b.createdAt.localeCompare(a.createdAt);

export default async function Home() {
  const { products, settings } = await getStore();
  const available = products.filter((p) => p.inStock).sort(byNewest);
  const featured = available.filter((p) => p.featured);
  const looks = (featured.length ? featured : available).slice(0, 4);
  const onSale = available
    .filter((p) => priceOf(p).was != null)
    .sort((a, b) => priceOf(b).percent - priceOf(a).percent);
  const tiles = CATEGORIES.flatMap((c) => {
    const inCategory = available.filter((p) => p.category === c.slug);
    // Prefer a picture the hero isn't already using.
    const pick = inCategory.find((p) => !looks.includes(p)) ?? inCategory[0];
    return pick ? [{ ...c, image: pick.images[0] }] : [];
  });

  return (
    <>
      <Hero looks={looks} sale={settings.saleActive && onSale.length > 0} />

      {tiles.length > 0 && (
        <section className="wrap section">
          <h2>Shop by occasion</h2>
          <div className="tiles">
            {tiles.map((c, i) => (
              <Reveal key={c.slug} delay={i * 60}>
                <Link href={`/shop?category=${c.slug}`} className="tile">
                  <span className="tile-photo"><Image src={c.image} alt="" fill sizes="(max-width: 700px) 46vw, (max-width: 1440px) 22vw, 320px" /></span>
                  <strong>{c.name}</strong>
                  <span className="muted">{c.note}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {settings.saleActive && onSale.length > 0 && (
        <section className="sale" aria-label="Sale">
          <div className="sale-copy">
            <h2>{settings.saleTitle}</h2>
            <p className="sale-percent">Up to {priceOf(onSale[0]).percent}% off</p>
            {settings.saleText && <p>{settings.saleText}</p>}
            <Link className="btn btn-sale" href="/shop?sale=1">Shop the sale</Link>
          </div>
          <div className="sale-photo">
            <Image src="/images/scarlet-formal.webp" alt="Woman in a scarlet and gold outfit seated on a carved stone ledge" fill sizes="(max-width: 860px) 100vw, 62vw" />
          </div>
        </section>
      )}

      <section className="wrap section">
        <div className="section-head">
          <h2>New in</h2>
          <Link className="text-btn" href="/shop">View all clothes</Link>
        </div>
        <div className="grid grid-new">
          {available.slice(0, 8).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      <section className="help">
        <div className="wrap">
          <h2>Not sure about the size or fabric?</h2>
          <p>Send us a message. We can share more photos and measurements before you order.</p>
          <a className="btn" target="_blank" rel="noopener noreferrer"
            href={whatsappLink(settings.whatsapp, `Hello ${settings.storeName}, I need help choosing a size.`)}>
            <WhatsAppIcon /> Ask on WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
