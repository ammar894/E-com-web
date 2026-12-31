"use client";

import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons";

/** Native <dialog>, so focus trapping and Escape come from the browser. */
export default function Drawer({ open, onClose, side, label, children }: {
  open: boolean; onClose: () => void; side: "left" | "right" | "top"; label: string; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref} className={`drawer drawer-${side}`} aria-label={label} onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="drawer-inner">
        <div className="drawer-head">
          <h2>{label}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><CloseIcon /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
