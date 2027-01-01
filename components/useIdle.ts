"use client";

import { useEffect, useState } from "react";

/** Turns true shortly after the page has loaded, for photos nobody can see yet. */
export function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const start = () => { timer = setTimeout(() => setIdle(true), 300); };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => { clearTimeout(timer); window.removeEventListener("load", start); };
  }, []);
  return idle;
}
