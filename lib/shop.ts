// Types and pure helpers shared by server and browser code.

export const CATEGORIES = [
  { slug: "pret", name: "Pret", note: "Ready to wear, every day" },
  { slug: "formal", name: "Formal", note: "Dinners and daawats" },
  { slug: "festive", name: "Festive", note: "Eid, mehndi and weddings" },
  { slug: "unstitched", name: "Unstitched", note: "For your own tailor" },
] as const;

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export const ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  /** Rupees. At least one of the two prices is always set. */
  originalPrice: number | null;
  discountedPrice: number | null;
  sizes: string[];
  images: string[];
  inStock: boolean;
  /** Shown in the home page hero. */
  featured: boolean;
  createdAt: string;
};

export type OrderLine = {
  productId: string;
  name: string;
  image: string;
  size: string;
  qty: number;
  price: number;
};

export type Order = {
  id: string;
  number: number;
  createdAt: string;
  status: OrderStatus;
  customer: { name: string; phone: string; city: string; address: string; notes: string };
  lines: OrderLine[];
  subtotal: number;
  delivery: number;
  total: number;
};

export type Settings = {
  storeName: string;
  whatsapp: string;
  deliveryFee: number;
  saleActive: boolean;
  saleTitle: string;
  saleText: string;
};

/** What the cart needs to know about a product. */
export type CatalogItem = {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  inStock: boolean;
};

/**
 * The one place that decides how a price is shown:
 * - only one price set, or both equal: that price, nothing struck out
 * - discounted lower than original: discounted price, original struck out
 */
export function priceOf(p: Pick<Product, "originalPrice" | "discountedPrice">) {
  const { originalPrice: o, discountedPrice: d } = p;
  if (o != null && d != null && d < o) {
    return { price: d, was: o, percent: Math.round((1 - d / o) * 100) };
  }
  return { price: o ?? d ?? 0, was: null, percent: 0 };
}

export const rupees = (n: number) => `Rs. ${n.toLocaleString("en-PK")}`;

/** Accepts 0300 1234567, +92 300..., 0092 300... and returns 92300... */
export function normalizePhone(input: string) {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "92" + d.slice(1);
  return d;
}

export function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export const categoryName = (slug: string) =>
  CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
