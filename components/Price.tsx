import { priceOf, rupees, type Product } from "@/lib/shop";

export default function Price({ product }: { product: Pick<Product, "originalPrice" | "discountedPrice"> }) {
  const { price, was } = priceOf(product);
  if (was == null) return <p className="price">{rupees(price)}</p>;
  return (
    <p className="price">
      <span className="sr">Now </span><span className="now">{rupees(price)}</span>{" "}
      <span className="sr">was </span><s>{rupees(was)}</s>
    </p>
  );
}
