"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { requireAdmin, signIn, signOut } from "./auth";
import {
  CATEGORIES, ORDER_STATUSES, SIZES, normalizePhone, priceOf,
  type OrderLine, type OrderStatus,
} from "./shop";
import {
  STORE_TAG, createOrder, createProduct, deletePhotos, getLiveStore, isShopPhoto, removeProduct,
  storePhoto, updateOrderStatus, updateProduct, updateSettings,
} from "./store";

export type FormState = { errors?: Record<string, string>; message?: string; ok?: boolean };

const MAX_IMAGES = 6;
const text = (fd: FormData, key: string, max = 200) =>
  String(fd.get(key) ?? "").trim().slice(0, max);

// ---------- Customer ----------

export async function placeOrder(_: FormState, fd: FormData): Promise<FormState> {
  const customer = {
    name: text(fd, "name", 100),
    phone: text(fd, "phone", 30),
    city: text(fd, "city", 60),
    address: text(fd, "address", 400),
    notes: text(fd, "notes", 500),
  };
  const errors: Record<string, string> = {};
  if (customer.name.length < 2) errors.name = "Enter your full name.";
  if (!/^\d{10,15}$/.test(normalizePhone(customer.phone)))
    errors.phone = "Enter a phone number we can reach, like 0300 1234567.";
  if (!customer.city) errors.city = "Enter your city.";
  if (customer.address.length < 8) errors.address = "Enter your house, street and area.";
  if (Object.keys(errors).length) return { errors };

  let cart: unknown;
  try {
    cart = JSON.parse(String(fd.get("cart")));
  } catch {
    cart = null;
  }
  if (!Array.isArray(cart) || !cart.length || cart.length > 50)
    return { message: "Your bag is empty. Add something before ordering." };

  // Names and prices come from the shop's own data, never from the browser.
  const { products, settings } = await getLiveStore();
  const lines: OrderLine[] = [];
  for (const entry of cart) {
    const product = products.find((p) => p.id === entry?.id);
    const qty = Number(entry?.qty);
    if (!product?.inStock)
      return { message: `${product?.name ?? "An item"} is no longer available. Remove it from your bag to continue.` };
    if (!Number.isInteger(qty) || qty < 1 || qty > 10)
      return { message: `Choose between 1 and 10 of ${product.name}.` };
    const size = String(entry?.size ?? "");
    if (product.sizes.length ? !product.sizes.includes(size) : size !== "")
      return { message: `The size you chose for ${product.name} is no longer available. Remove it and pick another.` };
    lines.push({
      productId: product.id, name: product.name, image: product.images[0] ?? "",
      size, qty, price: priceOf(product).price,
    });
  }
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const delivery = settings.deliveryFee;
  const id = await createOrder({ customer, lines, subtotal, delivery, total: subtotal + delivery });
  redirect(`/order/${id}`);
}

// ---------- Admin ----------

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const message = await signIn(String(fd.get("password") ?? ""));
  if (message) return { message };
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

function readPrice(fd: FormData, key: string, errors: Record<string, string>) {
  const raw = text(fd, key).replace(/[,\s]/g, "");
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0 || n > 100_000_000) {
    errors[key] = "Enter a whole number in rupees, like 8500.";
    return null;
  }
  return n;
}

/** Photos arrive one at a time, because Vercel limits the size of each request. */
export async function uploadPhoto(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a photo." };
  let webp: Buffer;
  try {
    webp = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 1600, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    return { error: "One of the photos couldn't be read. Use JPG, PNG or WebP." };
  }
  return { url: await storePhoto(webp) };
}

export async function saveProduct(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(fd, "id");
  const existing = id ? (await getLiveStore()).products.find((p) => p.id === id) : undefined;
  if (id && !existing) return { message: "This product was deleted. Go back and add it again." };

  const errors: Record<string, string> = {};
  const name = text(fd, "name", 120);
  if (!name) errors.name = "Give the product a name.";
  const category = text(fd, "category");
  if (!CATEGORIES.some((c) => c.slug === category)) errors.category = "Choose a category.";

  const originalPrice = readPrice(fd, "originalPrice", errors);
  const discountedPrice = readPrice(fd, "discountedPrice", errors);
  if (!errors.originalPrice && !errors.discountedPrice) {
    if (originalPrice == null && discountedPrice == null)
      errors.originalPrice = "Enter at least one price.";
    else if (originalPrice != null && discountedPrice != null && discountedPrice > originalPrice)
      errors.discountedPrice = "The discounted price can't be higher than the original.";
  }

  let images: string[] = [];
  try {
    images = (JSON.parse(String(fd.get("images"))) as unknown[]).map(String);
  } catch {}
  images = images.filter((src) => existing?.images.includes(src) || isShopPhoto(src));
  if (!images.length) errors.images = "Add at least one photo.";
  if (images.length > MAX_IMAGES) errors.images = `Use up to ${MAX_IMAGES} photos.`;
  if (Object.keys(errors).length) return { errors };

  const fields = {
    name, category, originalPrice, discountedPrice, images,
    description: text(fd, "description", 2000),
    sizes: SIZES.filter((s) => fd.getAll("sizes").includes(s)) as string[],
    inStock: fd.get("inStock") === "on",
    featured: fd.get("featured") === "on",
  };

  if (existing) {
    await updateProduct(existing.id, fields);
    await deletePhotos(existing.images.filter((src) => !images.includes(src)));
  } else {
    await createProduct(fields);
  }
  updateTag(STORE_TAG);
  redirect("/admin?saved=1");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await removeProduct(id);
  updateTag(STORE_TAG);
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status)) return;
  await updateOrderStatus(id, status);
  revalidatePath("/admin/orders");
}

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const storeName = text(fd, "storeName", 40);
  if (!storeName) errors.storeName = "Enter your shop's name.";
  const whatsapp = normalizePhone(text(fd, "whatsapp"));
  if (whatsapp && !/^\d{10,15}$/.test(whatsapp))
    errors.whatsapp = "Enter the full number, like 0300 1234567 or +92 300 1234567.";
  const deliveryFee = Number(text(fd, "deliveryFee") || 0);
  if (!Number.isInteger(deliveryFee) || deliveryFee < 0) errors.deliveryFee = "Enter a whole number, or 0 for free delivery.";
  const saleTitle = text(fd, "saleTitle", 60);
  const saleActive = fd.get("saleActive") === "on";
  if (saleActive && !saleTitle) errors.saleTitle = "Give the sale a title, or switch the banner off.";
  if (Object.keys(errors).length) return { errors };
  await updateSettings({ storeName, whatsapp, deliveryFee, saleActive, saleTitle, saleText: text(fd, "saleText", 200) });
  updateTag(STORE_TAG);
  return { ok: true, message: "Settings saved." };
}
