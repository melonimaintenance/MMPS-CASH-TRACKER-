import type { ReactNode } from "react";

export function GlassCard({
  children,
  className = "",
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div className={`glass ${className}`} onClick={onClick}>
      {children}
    </div>
  );
}
