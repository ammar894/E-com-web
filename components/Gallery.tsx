"use client";

import Image from "next/image";
import { useState } from "react";
import { useIdle } from "./useIdle";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const idle = useIdle();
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
        className="stage"
        // Set on the element directly: re-rendering on every mouse move makes the zoom stutter.
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const stage = e.currentTarget;
          const r = stage.getBoundingClientRect();
          stage.dataset.zoom = "";
          stage.style.setProperty("--origin", `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onPointerLeave={(e) => { delete e.currentTarget.dataset.zoom; }}
      >
        {images.map((src, i) => (idle || i === 0 || i === active) && (
          <Image key={src} src={src} alt={i === active ? name : ""} fill sizes="(max-width: 860px) 100vw, (max-width: 1440px) 45vw, 645px"
            className={i === active ? "on" : ""} preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} />
        ))}
      </div>
    </div>
  );
}
