import Image from "next/image";
import Link from "next/link";
import { priceOf, type Product } from "@/lib/shop";
import Price from "./Price";
import QuickAdd from "./QuickAdd";
import Reveal from "./Reveal";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { percent } = priceOf(product);
  const [first, second] = product.images;
  const sizes = "(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw";
  return (
    <Reveal className="card" delay={(index % 4) * 60}>
      <div className="card-photo">
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden>
          <Image src={first} alt="" fill sizes={sizes} />
          {second && <Image className="second" src={second} alt="" fill sizes={sizes} />}
        </Link>
        {!product.inStock ? <span className="tag">Sold out</span> : percent > 0 && <span className="tag tag-sale">{percent}% off</span>}
        {product.inStock && <QuickAdd id={product.id} name={product.name} sizes={product.sizes} />}
      </div>
      <h3><Link href={`/product/${product.slug}`}>{product.name}</Link></h3>
      <Price product={product} />
    </Reveal>
  );
}
