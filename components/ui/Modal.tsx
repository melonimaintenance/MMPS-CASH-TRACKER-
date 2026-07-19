"use client";

import type { ReactNode } from "react";

export function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center"
      style={{ background: "rgba(5,10,20,.78)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] max-h-[90vh] overflow-y-auto rounded-t-[20px] p-[18px] pb-8 border border-edge animate-[slideUp_.26s_ease_both]"
        style={{ background: "linear-gradient(155deg,var(--card) 0%,#152844 100%)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(44px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
