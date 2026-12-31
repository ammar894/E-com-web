"use client";

import { useOptimistic, useTransition } from "react";
import { setOrderStatus } from "@/lib/actions";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/shop";

export default function StatusSelect({ id, number, status }: { id: string; number: number; status: OrderStatus }) {
  const [shown, setShown] = useOptimistic(status);
  const [, start] = useTransition();
  return (
    <select className="status" data-status={shown} value={shown} aria-label={`Status of order ${number}`}
      onChange={(e) => {
        const next = e.target.value as OrderStatus;
        start(async () => { setShown(next); await setOrderStatus(id, next); });
      }}>
      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
    </select>
  );
}
