"use client";

import { useState, useTransition } from "react";

// window.confirm() is blocked in iOS home-screen mode, so deletes use a
// tap-again-to-confirm pattern instead (ported from the old app).
export function ConfirmDeleteButton({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!confirming) {
      setConfirming(true);
      setTimeout(() => setConfirming(false), 3000);
      return;
    }
    startTransition(async () => {
      await onConfirm();
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className={
        confirming
          ? "text-[11px] font-mono px-2 py-1 rounded-md border border-red text-red cursor-pointer"
          : "text-muted p-1 flex cursor-pointer"
      }
    >
      {confirming ? (pending ? "Deleting…" : "Tap again to delete") : "🗑️"}
    </button>
  );
}
