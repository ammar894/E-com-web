"use client";

import Image from "next/image";
import { useState } from "react";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  return (
    <div className="gallery">
      {images.length > 1 && (
        <div className="thumbs" role="group" aria-label="Product photos">
          {images.map((src, i) => (
            <button key={src} type="button" aria-pressed={i === active} aria-label={`Photo ${i + 1} of ${images.length}`} onClick={() => setActive(i)}>
              <Image src={src} alt="" fill sizes="80px" />
            </button>
          ))}
        </div>
      )}
      <div
        className="stage" data-zoom={origin ? "" : undefined}
        style={{ "--origin": origin ?? "50% 50%" } as React.CSSProperties}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onPointerLeave={() => setOrigin(null)}
      >
        {images.map((src, i) => (
          <Image key={src} src={src} alt={i === active ? name : ""} fill sizes="(max-width: 860px) 100vw, 55vw"
            className={i === active ? "on" : ""} preload={i === 0} />
        ))}
      </div>
    </div>
  );
}
