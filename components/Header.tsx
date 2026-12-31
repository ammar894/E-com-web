"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import Drawer from "./Drawer";
import { BagIcon, MenuIcon, SearchIcon } from "./icons";
import Logo from "./Logo";

export type HeaderCategory = { slug: string; name: string; note: string; image?: string };

export default function Header({ storeName, sale, categories }: { storeName: string; sale: boolean; categories: HeaderCategory[] }) {
  const { count, setOpen } = useCart();
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const close = useCallback(() => setPanel(null), []);

  const path = usePathname();
  const params = useSearchParams();
  useEffect(close, [path, params, close]);

  const inShop = path === "/shop";
  const category = inShop ? params.get("category") : null;
  const onSale = inShop && params.get("sale") === "1";
  const current = (on: boolean) => (on ? ("page" as const) : undefined);

  const links = (
    <>
      <Link href="/shop" className="all-link" aria-current={current(inShop && !category && !onSale)}>All clothes</Link>
      {categories.map((c) => (
        <Link key={c.slug} href={`/shop?category=${c.slug}`} aria-current={current(category === c.slug)}>{c.name}</Link>
      ))}
      {sale && <Link className="sale-link" href="/shop?sale=1" aria-current={current(onSale && !category)}>Sale</Link>}
    </>
  );

  return (
    <header className="header">
      <div className="wrap header-row">
        <button type="button" className="icon-btn menu-btn" onClick={() => setPanel("menu")} aria-label="Open menu"><MenuIcon /></button>
        <Logo name={storeName} />
        <div className="nav-area">
          <nav className="nav" aria-label="Main">{links}</nav>
          {/* Picture menu: opens on hover or keyboard focus of the links above. */}
          <div className="mega">
            <div className="wrap mega-row">
              {categories.filter((c) => c.image).map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} tabIndex={-1}>
                  <span className="mega-photo"><Image src={c.image!} alt="" fill sizes="22vw" /></span>
                  <strong>{c.name}</strong>
                  <span className="muted">{c.note}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="header-tools">
          <button type="button" className="search-btn" onClick={() => setPanel("search")} aria-label="Search clothes">
            <SearchIcon /><span>Search clothes</span>
          </button>
          <button type="button" className="bag-btn" onClick={() => setOpen(true)} aria-label={`Open bag, ${count} items`}>
            <BagIcon /><span className="bag-word">Bag</span>{count > 0 && <span key={count} className="count">{count}</span>}
          </button>
        </div>
      </div>
      <Drawer open={panel === "menu"} onClose={close} side="left" label="Menu">
        <nav className="menu-links" aria-label="Mobile">{links}</nav>
      </Drawer>
      <Drawer open={panel === "search"} onClose={close} side="top" label="Search">
        <form action="/shop" className="search-form">
          <input type="search" name="q" placeholder="Try kurta, lehenga or green" aria-label="Search clothes" required />
          <button className="btn">Search</button>
        </form>
      </Drawer>
    </header>
  );
}
