import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import SortSelect from "@/components/SortSelect";
import { CATEGORIES, categoryName, priceOf } from "@/lib/shop";
import { getStore } from "@/lib/store";

type Search = Promise<Record<string, string | string[] | undefined>>;

async function filters(searchParams: Search) {
  const raw = await searchParams;
  const one = (key: string) => (typeof raw[key] === "string" ? raw[key].trim() : "");
  const category = CATEGORIES.some((c) => c.slug === one("category")) ? one("category") : "";
  const q = one("q").slice(0, 80);
  const sale = one("sale") === "1";
  const sort = ["low", "high"].includes(one("sort")) ? one("sort") : "new";
  const title = q ? `Results for “${q}”` : sale && !category ? "Sale" : category ? categoryName(category) : "All clothes";
  return { category, q, sale, sort, title };
}

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  return { title: (await filters(searchParams)).title };
}

export default async function Shop({ searchParams }: { searchParams: Search }) {
  const f = await filters(searchParams);
  const { products } = await getStore();

  const href = (change: Partial<typeof f>) => {
    const n = { ...f, ...change };
    const params = new URLSearchParams();
    if (n.category) params.set("category", n.category);
    if (n.sale) params.set("sale", "1");
    if (n.q) params.set("q", n.q);
    if (n.sort !== "new") params.set("sort", n.sort);
    return params.size ? `/shop?${params}` : "/shop";
  };

  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = products
    .filter((p) => !f.category || p.category === f.category)
    .filter((p) => !f.sale || priceOf(p).was != null)
    .filter((p) => {
      const haystack = `${p.name} ${p.description} ${categoryName(p.category)}`.toLowerCase();
      return words.every((w) => haystack.includes(w));
    })
    .sort((a, b) =>
      Number(b.inStock) - Number(a.inStock) ||
      (f.sort === "low" ? priceOf(a).price - priceOf(b).price
        : f.sort === "high" ? priceOf(b).price - priceOf(a).price
        : b.createdAt.localeCompare(a.createdAt)));

  return (
    <div className="wrap shop">
      <h1>{f.title}</h1>
      <div className="filters">
        <nav className="chips" aria-label="Filter clothes">
          <Link prefetch scroll={false} href={href({ category: "" })} aria-current={!f.category ? "true" : undefined}>All</Link>
          {CATEGORIES.map((c) => (
            <Link prefetch key={c.slug} scroll={false} href={href({ category: c.slug })} aria-current={f.category === c.slug ? "true" : undefined}>{c.name}</Link>
          ))}
          <Link prefetch scroll={false} className="chip-sale" href={href({ sale: !f.sale })} aria-current={f.sale ? "true" : undefined}>On sale</Link>
        </nav>
        <SortSelect value={f.sort} hrefs={{ new: href({ sort: "new" }), low: href({ sort: "low" }), high: href({ sort: "high" }) }} />
      </div>
      <p className="muted" role="status">{shown.length} {shown.length === 1 ? "piece" : "pieces"}</p>
      {shown.length ? (
        <div className="grid">{shown.map((p, i) => <ProductCard key={p.id} product={p} index={i} eager={i < 4} />)}</div>
      ) : (
        <div className="empty">
          <p>Nothing matches that. Try a different word or clear the filters.</p>
          <Link className="btn" href="/shop">Clear filters</Link>
        </div>
      )}
    </div>
  );
}
