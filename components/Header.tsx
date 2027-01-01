"use client";

import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import Drawer from "./Drawer";
import { BagIcon, MenuIcon, SearchIcon } from "./icons";
import Logo from "./Logo";
import NavLinks from "./NavLinks";
import { useIdle } from "./useIdle";

export type HeaderCategory = { slug: string; name: string; note: string; image?: string };

/** Covers the browser's back and forward buttons; links close their own panel. */
function OnNavigate({ run }: { run: () => void }) {
  const path = usePathname();
  const params = useSearchParams();
  useEffect(run, [path, params, run]);
  return null;
}

export default function Header({ storeName, sale, categories }: { storeName: string; sale: boolean; categories: HeaderCategory[] }) {
  const { count, setOpen } = useCart();
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const [megaShut, setMegaShut] = useState(false);
  const close = useCallback(() => setPanel(null), []);
  const idle = useIdle();

  return (
    <header className="header">
      <Suspense><OnNavigate run={close} /></Suspense>
      <div className="wrap header-row">
        <button type="button" className="icon-btn menu-btn" onClick={() => setPanel("menu")} aria-label="Open menu"><MenuIcon /></button>
        <Logo name={storeName} />
        {/* Choosing a link shuts the picture menu until the pointer or focus moves on. */}
        <div className="nav-area" data-shut={megaShut || undefined}
          onClick={() => setMegaShut(true)} onPointerLeave={() => setMegaShut(false)} onBlur={() => setMegaShut(false)}>
          <nav className="nav" aria-label="Main"><NavLinks categories={categories} sale={sale} /></nav>
          {/* Picture menu: opens on hover or keyboard focus of the links above. */}
          <div className="mega">
            <div className="wrap mega-row">
              {categories.filter((c) => c.image).map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} tabIndex={-1}>
                  <span className="mega-photo">{idle && <Image src={c.image!} alt="" fill sizes="(max-width: 1440px) 22vw, 314px" />}</span>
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
        <nav className="menu-links" aria-label="Mobile" onClick={close}><NavLinks categories={categories} sale={sale} /></nav>
      </Drawer>
      <Drawer open={panel === "search"} onClose={close} side="top" label="Search">
        <Form action="/shop" className="search-form" onSubmit={close}>
          <input type="search" name="q" placeholder="Try kurta, lehenga or green" aria-label="Search clothes" required data-autofocus />
          <button className="btn">Search</button>
        </Form>
      </Drawer>
    </header>
  );
}
