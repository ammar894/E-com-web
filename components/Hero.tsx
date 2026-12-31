"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/shop";
import ArchClip from "./ArchClip";
import Price from "./Price";

export default function Hero({ looks, sale }: { looks: Product[]; sale: boolean }) {
  const [active, setActive] = useState(0);
  const look = looks[active];
  const next = (active + 1) % looks.length;
  return (
    <section className="hero">
      <ArchClip />
      <div className="wrap hero-row">
        <div className="hero-copy">
          <h1>Dressed for every celebration.</h1>
          <p>Embroidered suits, flowing ghararas and easy everyday kurtas. Order online and pay when it reaches you.</p>
          <div className="hero-actions">
            <Link className="btn btn-light" href="/shop">Shop all clothes</Link>
            {sale && <Link className="btn btn-ghost" href="/shop?sale=1">See the sale</Link>}
          </div>
          {looks.length > 1 && (
            <div className="looks" role="group" aria-label="Choose a look">
              {looks.map((p, i) => (
                <button key={p.id} type="button" aria-pressed={i === active} aria-label={`Show ${p.name}`} onClick={() => setActive(i)}>
                  <Image src={p.images[1] ?? p.images[0]} alt="" fill sizes="96px" />
                </button>
              ))}
            </div>
          )}
        </div>
        {look && (
          <div className="hero-stage">
            <div className="hero-main">
            <div className="arch arch-main">
              <div className="arch-photo">
                {looks.map((p, i) => (
                  <Image key={p.id} src={p.images[0]} alt={i === active ? p.name : ""} fill sizes="(max-width: 860px) 80vw, 36vw"
                    className={i === active ? "on" : ""} preload={i === 0} />
                ))}
              </div>
            </div>
            <Link key={look.id} className="hero-tag" href={`/product/${look.slug}`}>
              <span>{look.name}</span>
              <Price product={look} />
            </Link>
            </div>
            {looks.length > 1 && (
              <button type="button" className="arch arch-next" onClick={() => setActive(next)} aria-label={`Next look: ${looks[next].name}`}>
                <span className="arch-photo">
                  {looks.map((p, i) => (
                    <Image key={p.id} src={p.images[0]} alt="" fill sizes="20vw" className={i === next ? "on" : ""} />
                  ))}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
