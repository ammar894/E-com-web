import Image from "next/image";
import Link from "next/link";
import { priceOf, type Product } from "@/lib/shop";
import Price from "./Price";
import QuickAdd from "./QuickAdd";
import Reveal from "./Reveal";

export default function ProductCard({ product, index = 0, eager = false }: { product: Product; index?: number; eager?: boolean }) {
  const { percent } = priceOf(product);
  const [first, second] = product.images;
  const sizes = "(max-width: 700px) 46vw, (max-width: 1100px) 30vw, (max-width: 1440px) 22vw, 320px";
  return (
    <Reveal className="card" delay={(index % 4) * 60}>
      <div className="card-photo">
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden>
          <Image src={first} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
          {second && <Image className="second" src={second} alt="" fill sizes={sizes} fetchPriority="low" />}
        </Link>
        {!product.inStock ? <span className="tag">Sold out</span> : percent > 0 && <span className="tag tag-sale">{percent}% off</span>}
        {product.inStock && <QuickAdd id={product.id} name={product.name} sizes={product.sizes} />}
      </div>
      <h3><Link href={`/product/${product.slug}`}>{product.name}</Link></h3>
      <Price product={product} />
    </Reveal>
  );
}
