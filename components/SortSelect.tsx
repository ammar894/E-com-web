"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function SortSelect({ value, hrefs }: { value: string; hrefs: Record<string, string> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="sort" data-pending={pending || undefined}>
      <span>Sort by</span>
      <select value={value} onChange={(e) => start(() => router.push(hrefs[e.target.value], { scroll: false }))}>
        <option value="new">Newest</option>
        <option value="low">Price, low to high</option>
        <option value="high">Price, high to low</option>
      </select>
    </label>
  );
}
