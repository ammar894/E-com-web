"use client";

import { useState, useTransition } from "react";
import { deleteProduct } from "@/lib/actions";

export default function DeleteButton({ id, name }: { id: string; name: string }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  if (!asking) {
    return <button type="button" className="text-btn" onClick={() => setAsking(true)} aria-label={`Delete ${name}`}>Delete</button>;
  }
  return (
    <span className="confirm">
      <button type="button" className="text-btn danger" autoFocus disabled={pending} onClick={() => start(() => deleteProduct(id))}>
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button type="button" className="text-btn" disabled={pending} onClick={() => setAsking(false)}>Keep</button>
    </span>
  );
}
