import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BuyBox from "@/components/BuyBox";
import Gallery from "@/components/Gallery";
import { WhatsAppIcon } from "@/components/icons";
import Price from "@/components/Price";
import ProductCard from "@/components/ProductCard";
import { categoryName, priceOf, rupees, whatsappLink } from "@/lib/shop";
import { getStore } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

/** Builds every product page ahead of time. New products are built on their first visit. */
export async function generateStaticParams() {
  return (await getStore()).products.map(({ slug }) => ({ slug }));
}

async function find(params: Props["params"]) {
  const { slug } = await params;
  const store = await getStore();
  return { ...store, product: store.products.find((p) => p.slug === slug) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product } = await find(params);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: Props) {
  const { product, products, settings } = await find(params);
  if (!product) notFound();
  const { price, was, percent } = priceOf(product);
  const others = products.filter((p) => p.id !== product.id && p.inStock);
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, 4);

  return (
    <>
      <div className="wrap product">
        <Gallery images={product.images} name={product.name} />
        <div className="details">
          <Link className="text-btn" href={`/shop?category=${product.category}`}>{categoryName(product.category)}</Link>
          <h1>{product.name}</h1>
          <div className="price-big">
            <Price product={product} />
            {was != null && <span className="save">You save {rupees(was - price)} ({percent}%)</span>}
          </div>
          {product.description && <p className="description">{product.description}</p>}
          <BuyBox key={product.id} product={product} />
          <a className="btn btn-line wide" target="_blank" rel="noopener noreferrer"
            href={whatsappLink(settings.whatsapp, `Hello, I'd like to know more about the ${product.name} (${rupees(price)}).`)}>
            <WhatsAppIcon /> Ask about this piece
          </a>
          <dl className="facts">
            <div><dt>Delivery</dt><dd>{settings.deliveryFee ? `${rupees(settings.deliveryFee)} per order` : "Free"}</dd></div>
            <div><dt>Payment</dt><dd>Cash when it arrives</dd></div>
          </dl>
        </div>
      </div>
      {related.length > 0 && (
        <section className="wrap section">
          <h2>You may also like</h2>
          <div className="grid grid-related">{related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
        </section>
      )}
    </>
  );
}
