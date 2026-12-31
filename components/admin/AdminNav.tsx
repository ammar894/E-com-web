"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav({ newOrders }: { newOrders: number }) {
  const path = usePathname();
  const on = (test: boolean) => (test ? ("page" as const) : undefined);
  return (
    <nav className="admin-nav" aria-label="Admin">
      <Link href="/admin" aria-current={on(path === "/admin" || path.startsWith("/admin/products"))}>Products</Link>
      <Link href="/admin/orders" aria-current={on(path === "/admin/orders")}>
        Orders{newOrders > 0 && <span className="count">{newOrders}</span>}
      </Link>
      <Link href="/admin/settings" aria-current={on(path === "/admin/settings")}>Settings</Link>
    </nav>
  );
}
