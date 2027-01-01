import "server-only";
import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { Order, OrderStatus, Product, Settings } from "./shop";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const BUCKET = "products";

function connect() {
  if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY. See README.md.");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    // Requests themselves are never cached. getStore below decides what is.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
let client: ReturnType<typeof connect> | undefined;
const db = () => (client ??= connect());

/** Supabase returns errors instead of throwing them; turn them into real ones. */
function check<T>({ data, error }: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (error) throw new Error(`Database: ${error.message}`);
  return data as NonNullable<T>;
}

const isId = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

// ---------- Products ----------

export type ProductFields = Omit<Product, "id" | "slug" | "createdAt">;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw database rows
const toProduct = (r: any): Product => ({
  id: r.id, slug: r.slug, name: r.name, category: r.category, description: r.description,
  originalPrice: r.original_price, discountedPrice: r.discounted_price,
  sizes: r.sizes, images: r.images, inStock: r.in_stock, featured: r.featured, createdAt: r.created_at,
});

const fromFields = (f: ProductFields) => ({
  name: f.name, category: f.category, description: f.description,
  original_price: f.originalPrice, discounted_price: f.discountedPrice,
  sizes: f.sizes, images: f.images, in_stock: f.inStock, featured: f.featured,
});

export async function updateProduct(id: string, fields: ProductFields) {
  check(await db().from("products").update(fromFields(fields)).eq("id", id).select("id"));
}

export async function createProduct(fields: ProductFields) {
  const base = fields.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const result = await db().from("products").insert({ slug, ...fromFields(fields) }).select("id");
    // 23505: that web address is taken, so try the next number.
    if (result.error?.code === "23505" && n < 50) continue;
    check(result);
    return;
  }
}

export async function removeProduct(id: string) {
  if (!isId(id)) return;
  const rows = check(await db().from("products").delete().eq("id", id).select("images"));
  await deletePhotos(rows.flatMap((r) => r.images as string[]));
}

// ---------- Shop data ----------

async function readStore(): Promise<{ products: Product[]; settings: Settings }> {
  const [products, settings] = await Promise.all([
    db().from("products").select("*").order("created_at", { ascending: false }),
    db().from("settings").select("*").single(),
  ]);
  const s = check(settings);
  return {
    products: check(products).map(toProduct),
    settings: {
      storeName: s.store_name, whatsapp: s.whatsapp, deliveryFee: s.delivery_fee,
      saleActive: s.sale_active, saleTitle: s.sale_title, saleText: s.sale_text,
    },
  };
}

/** Admin changes clear this tag, so they show straight away. */
export const STORE_TAG = "store";

/** For shop pages: a saved copy, so visitors don't wait for the database. */
export const getStore = cache(unstable_cache(readStore, ["store", url ?? ""], {
  tags: [STORE_TAG],
  revalidate: 300, // picks up edits made directly in Supabase
}));

/** For orders and the admin area, which must see the database as it is now. */
export const getLiveStore = cache(readStore);

export async function updateSettings(s: Settings) {
  check(await db().from("settings").update({
    store_name: s.storeName, whatsapp: s.whatsapp, delivery_fee: s.deliveryFee,
    sale_active: s.saleActive, sale_title: s.saleTitle, sale_text: s.saleText,
  }).eq("id", true).select("id"));
}

// ---------- Orders ----------

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw database rows
const toOrder = ({ created_at, ...r }: any): Order => ({ ...r, createdAt: created_at });

export async function getOrders(): Promise<Order[]> {
  return check(await db().from("orders").select("*").order("created_at", { ascending: false }).limit(500)).map(toOrder);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!isId(id)) return null;
  const { data, error } = await db().from("orders").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Database: ${error.message}`);
  return data && toOrder(data);
}

export async function countNewOrders() {
  const { count, error } = await db().from("orders").select("id", { count: "exact", head: true }).eq("status", "new");
  if (error) throw new Error(`Database: ${error.message}`);
  return count ?? 0;
}

export async function createOrder(order: Omit<Order, "id" | "number" | "createdAt" | "status">): Promise<string> {
  return check(await db().from("orders").insert(order).select("id").single()).id;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  if (isId(id)) check(await db().from("orders").update({ status }).eq("id", id).select("id"));
}

// ---------- Photos ----------

const photoPrefix = () => `${url}/storage/v1/object/public/${BUCKET}/`;
export const isShopPhoto = (src: string) =>
  src.startsWith(photoPrefix()) && /^[0-9a-f-]{36}\.webp$/.test(src.slice(photoPrefix().length));

export async function storePhoto(webp: Buffer) {
  const name = `${crypto.randomUUID()}.webp`;
  check(await db().storage.from(BUCKET).upload(name, webp, { contentType: "image/webp", cacheControl: "31536000" }));
  return photoPrefix() + name;
}

/** Skips the sample photos, which are part of the site itself. */
export async function deletePhotos(images: string[]) {
  const names = images.filter(isShopPhoto).map((src) => src.slice(photoPrefix().length));
  if (!names.length) return;
  const { error } = await db().storage.from(BUCKET).remove(names);
  // The product is already saved; a leftover file is not worth failing for.
  if (error) console.error("Could not delete old photos:", error.message);
}
