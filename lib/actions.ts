"use server";

import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { requireAdmin, signIn, signOut } from "./auth";
import {
  CATEGORIES, ORDER_STATUSES, SIZES, normalizePhone, priceOf,
  type Order, type OrderLine, type OrderStatus, type Product,
} from "./shop";
import { UPLOAD_DIR, getStore, updateStore } from "./store";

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
  const result = await updateStore((store): { id: string } | { problem: string } => {
    const lines: OrderLine[] = [];
    for (const entry of cart) {
      const product = store.products.find((p) => p.id === entry?.id);
      const qty = Number(entry?.qty);
      if (!product?.inStock)
        return { problem: `${product?.name ?? "An item"} is no longer available. Remove it from your bag to continue.` };
      if (!Number.isInteger(qty) || qty < 1 || qty > 10)
        return { problem: `Choose between 1 and 10 of ${product.name}.` };
      const size = String(entry?.size ?? "");
      if (product.sizes.length ? !product.sizes.includes(size) : size !== "")
        return { problem: `The size you chose for ${product.name} is no longer available. Remove it and pick another.` };
      lines.push({
        productId: product.id, name: product.name, image: product.images[0] ?? "",
        size, qty, price: priceOf(product).price,
      });
    }
    const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
    const delivery = store.settings.deliveryFee;
    const order: Order = {
      id: randomUUID(),
      number: Math.max(1000, ...store.orders.map((o) => o.number)) + 1,
      createdAt: new Date().toISOString(),
      status: "new",
      customer, lines, subtotal, delivery, total: subtotal + delivery,
    };
    store.orders.unshift(order);
    return { id: order.id };
  });

  if ("problem" in result) return { message: result.problem };
  redirect(`/order/${result.id}`);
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

async function saveImage(file: File) {
  const name = `${randomUUID()}.webp`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await sharp(Buffer.from(await file.arrayBuffer()))
    .rotate()
    .resize({ width: 1600, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name));
  return `/uploads/${name}`;
}

export async function saveProduct(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const id = text(fd, "id");
  const existing = id ? (await getStore()).products.find((p) => p.id === id) : undefined;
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

  // "order" lists the pictures as arranged in the form: a kept path, or "new:<n>" for an upload.
  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  let order: string[] = [];
  try {
    order = (JSON.parse(String(fd.get("order"))) as unknown[]).map(String);
  } catch {}
  order = order.filter((o) => (o.startsWith("new:") ? files[Number(o.slice(4))] : existing?.images.includes(o)));
  if (!order.length) errors.images = "Add at least one photo.";
  if (order.length > MAX_IMAGES) errors.images = `Use up to ${MAX_IMAGES} photos.`;
  if (Object.keys(errors).length) return { errors };

  let images: string[];
  try {
    images = await Promise.all(
      order.map((o) => (o.startsWith("new:") ? saveImage(files[Number(o.slice(4))]) : o)),
    );
  } catch {
    return { errors: { images: "One of the photos couldn't be read. Use JPG, PNG or WebP." } };
  }

  const fields = {
    name, category, originalPrice, discountedPrice, images,
    description: text(fd, "description", 2000),
    sizes: SIZES.filter((s) => fd.getAll("sizes").includes(s)) as string[],
    inStock: fd.get("inStock") === "on",
    featured: fd.get("featured") === "on",
  };

  await updateStore((store) => {
    const current = store.products.find((p) => p.id === id);
    if (current) return void Object.assign(current, fields);
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
    let slug = base;
    for (let n = 2; store.products.some((p) => p.slug === slug); n++) slug = `${base}-${n}`;
    const product: Product = { id: randomUUID(), slug, createdAt: new Date().toISOString(), ...fields };
    store.products.unshift(product);
  });
  revalidatePath("/", "layout");
  redirect("/admin?saved=1");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await updateStore((s) => { s.products = s.products.filter((p) => p.id !== id); });
  revalidatePath("/", "layout");
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status)) return;
  await updateStore((s) => {
    const order = s.orders.find((o) => o.id === id);
    if (order) order.status = status;
  });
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
  await updateStore((s) => {
    s.settings = { storeName, whatsapp, deliveryFee, saleActive, saleTitle, saleText: text(fd, "saleText", 200) };
  });
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved." };
}
