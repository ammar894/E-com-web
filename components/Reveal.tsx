"use client";

import { useEffect, useRef } from "react";

/** Eases content in as it scrolls into view. Without JavaScript it is simply visible. */
export default function Reveal({ children, className = "", delay = 0 }: {
  children: React.ReactNode; className?: string; delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    // Leave alone anything already on screen, so nothing flickers on load.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("before-reveal");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.classList.add("revealed");
      el.classList.remove("before-reveal");
      observer.disconnect();
    }, { rootMargin: "0px 0px -40px" });
    observer.observe(el);
    return () => { observer.disconnect(); el.classList.remove("before-reveal"); };
  }, []);
  return <div ref={ref} className={className} style={{ "--delay": `${delay}ms` } as React.CSSProperties}>{children}</div>;
}
