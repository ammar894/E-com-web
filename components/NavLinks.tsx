"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { HeaderCategory } from "./Header";

type Props = { categories: HeaderCategory[]; sale: boolean };

function Links({ categories, sale, here }: Props & { here?: string }) {
  const current = (place: string) => (here === place ? ("page" as const) : undefined);
  return (
    <>
      <Link href="/shop" className="all-link" aria-current={current("all")}>All clothes</Link>
      {categories.map((c) => (
        <Link key={c.slug} href={`/shop?category=${c.slug}`} aria-current={current(c.slug)}>{c.name}</Link>
      ))}
      {sale && <Link className="sale-link" href="/shop?sale=1" aria-current={current("sale")}>Sale</Link>}
    </>
  );
}

function CurrentLinks(props: Props) {
  const path = usePathname();
  const params = useSearchParams();
  const here = path !== "/shop" ? undefined : params.get("category") ?? (params.get("sale") === "1" ? "sale" : "all");
  return <Links {...props} here={here} />;
}

/** Prebuilt pages don't know the address's ?query, so they ship the plain links first. */
export default function NavLinks(props: Props) {
  return <Suspense fallback={<Links {...props} />}><CurrentLinks {...props} /></Suspense>;
}
