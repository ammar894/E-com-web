"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/shop";
import ArchClip from "./ArchClip";
import Price from "./Price";
import { useIdle } from "./useIdle";

export default function Hero({ looks, sale }: { looks: Product[]; sale: boolean }) {
  const [active, setActive] = useState(0);
  const idle = useIdle();
  const look = looks[active];
  const next = (active + 1) % looks.length;
  // The arches crop the sides off, so the photos need to be wider than their frames (see sizes).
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
                {looks.map((p, i) => (idle || i === active) && (
                  <Image key={p.id} src={p.images[0]} alt={i === active ? p.name : ""} fill sizes="(max-width: 860px) 75vw, (max-width: 1100px) 52vw, (max-width: 1440px) 42vw, 640px"
                    className={i === active ? "on" : ""} preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} />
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
                  {looks.map((p, i) => (idle || i === next) && (
                    <Image key={p.id} src={p.images[0]} alt="" fill sizes="(max-width: 860px) 43vw, (max-width: 1100px) 30vw, (max-width: 1440px) 24vw, 370px" className={i === next ? "on" : ""} />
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
