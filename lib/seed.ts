import type { Product, Settings } from "./shop";

// Sample catalogue written to data/store.json on first run. Edit or delete it from /admin.

const stitched = ["S", "M", "L", "XL"];

const item = (
  slug: string,
  image: string,
  name: string,
  category: string,
  originalPrice: number | null,
  discountedPrice: number | null,
  description: string,
  extra: Partial<Product> = {},
): Omit<Product, "createdAt"> => ({
  id: slug,
  slug,
  name,
  category,
  originalPrice,
  discountedPrice,
  description,
  sizes: category === "unstitched" ? [] : stitched,
  images: [`/images/${image}.webp`, `/images/${image}-detail.webp`],
  inStock: true,
  featured: false,
  ...extra,
});

export const seedProducts: Product[] = [
  item("mint-net-gharara-set", "mint-gharara", "Mint Net Gharara Set", "formal", 24500, 19900,
    "An embroidered shirt over a tiered gharara, with a sheer net dupatta finished in a wide gota border.", { featured: true }),
  item("aqua-block-print-three-piece", "aqua-suit", "Aqua Block Print Three Piece", "pret", 7500, null,
    "Straight kurta with block-printed motifs, matching trousers and a dupatta that fades from white to aqua.", { featured: true }),
  item("mustard-embroidered-long-kurta", "mustard-kurta", "Mustard Embroidered Long Kurta", "pret", 9800, 7900,
    "Floor-length kurta with floral embroidery at the shoulders and scattered along the skirt. Belt included.", { featured: true }),
  item("rani-pink-chevron-suit", "rani-suit", "Rani Pink Chevron Suit", "pret", 11200, 8900,
    "Long shirt in a rani pink and gold chevron pattern, with a plain gold dupatta and pink trousers."),
  item("printed-kurta-green-dupatta", "printed-kurta", "Striped Kurta with Green Dupatta", "pret", null, 6900,
    "A geometric printed kurta in red, teal and white, paired with a bright green dupatta."),
  item("emerald-tiered-lehenga", "emerald-lehenga", "Emerald Tiered Lehenga", "festive", 68000, null,
    "A full, layered emerald skirt with a richly worked blouse and sheer embellished sleeves."),
  item("maroon-gota-work-fabric", "fabric-maroon", "Maroon Gota Work Fabric", "unstitched", 14500, 11900,
    "Deep maroon fabric with vertical gold lines and a heavy worked border. Sold unstitched."),
  item("teal-flared-maxi", "teal-maxi", "Teal Flared Maxi", "formal", 14500, null,
    "Wrap-front maxi with full sleeves and a wide ruffled hem that moves when you do."),
  item("scarlet-gold-border-formal", "scarlet-formal", "Scarlet Gold Border Formal", "festive", 32000, 25600,
    "A flowing scarlet drape with gold borders, made for mehndi nights and wedding dinners."),
  item("burgundy-button-front-frock", "burgundy-frock", "Burgundy Button Front Frock", "pret", 6900, null,
    "A gathered winter frock with a neat collar, button front and three-quarter sleeves."),
  item("mirror-work-fabric", "fabric-embroidered", "Mirror Work Panel Fabric", "unstitched", 8500, null,
    "Orange and green panels covered in mirror work and hand-style embroidery. Sold unstitched."),
].map((p, i) => ({ ...p, createdAt: new Date(Date.UTC(2026, 11, 30 - i)).toISOString() }));

export const seedSettings: Settings = {
  storeName: "Zeenara",
  whatsapp: "",
  deliveryFee: 250,
  saleActive: true,
  saleTitle: "The winter sale",
  saleText: "Selected pret, formal and festive pieces are reduced while sizes last.",
};
