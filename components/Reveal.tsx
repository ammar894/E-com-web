"use client";

import { useEffect, useRef } from "react";

/** Eases content in as it scrolls into view. Without JavaScript it is simply visible. */
export default function Reveal({ children, className = "", delay = 0 }: {
  children: React.ReactNode; className?: string; delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let hidden = false;
    // The observer reports the starting position too, without forcing a layout for every card.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !hidden && entry.boundingClientRect.top > 0) {
        hidden = true;
        el.classList.add("before-reveal");
        return;
      }
      // Leave alone anything already on screen, so nothing flickers on load.
      if (hidden) {
        el.classList.add("revealed");
        el.classList.remove("before-reveal");
      }
      observer.disconnect();
    });
    observer.observe(el);
    return () => { observer.disconnect(); el.classList.remove("before-reveal"); };
  }, []);
  return <div ref={ref} className={className} style={{ "--delay": `${delay}ms` } as React.CSSProperties}>{children}</div>;
}
