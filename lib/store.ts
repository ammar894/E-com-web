import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { seedProducts, seedSettings } from "./seed";
import type { Order, Product, Settings } from "./shop";

type Store = { products: Product[]; orders: Order[]; settings: Settings };

export const DATA_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const FILE = path.join(DATA_DIR, "store.json");

async function load(): Promise<Store> {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch (e) {
    // Only a missing file means "first run". A damaged file must not be replaced by samples.
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return { products: seedProducts, orders: [], settings: seedSettings };
  }
}

async function save(store: Store) {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${randomUUID()}.tmp`;
  await writeFile(tmp, JSON.stringify(store, null, 2));
  for (let attempt = 0; ; attempt++) {
    try {
      return await rename(tmp, FILE);
    } catch (e) {
      // Windows refuses the swap while another request is reading the file.
      if (attempt >= 10) throw e;
      await new Promise((r) => setTimeout(r, 20 * (attempt + 1)));
    }
  }
}

/** Read once per request. */
export const getStore = cache(load);

// On globalThis because Next can load this module more than once in a process.
const g = globalThis as { __storeQueue?: Promise<unknown> };

/** Applies changes one at a time so two simultaneous orders can't overwrite each other. */
export function updateStore<T>(change: (store: Store) => T): Promise<T> {
  const run = (g.__storeQueue ?? Promise.resolve()).then(async () => {
    const store = await load();
    const result = change(store);
    await save(store);
    return result;
  });
  g.__storeQueue = run.catch(() => {});
  return run;
}
