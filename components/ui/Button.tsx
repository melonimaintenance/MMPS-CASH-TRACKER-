import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "green" | "orange" | "purple" | "cancel" | "skip";

const VARIANT_STYLES: Record<Variant, string> = {
  green: "text-bg3 font-extrabold shadow-[0_6px_20px_-6px_rgba(46,204,113,0.6)]",
  orange: "text-[#1A0800] font-extrabold",
  purple: "text-white font-extrabold",
  cancel: "border border-line text-muted font-bold bg-transparent",
  skip: "text-muted font-bold bg-transparent",
};

const VARIANT_BG: Partial<Record<Variant, string>> = {
  green: "linear-gradient(135deg,var(--lime),var(--green))",
  orange: "linear-gradient(135deg,var(--orange-l),var(--orange))",
  purple: "linear-gradient(135deg,var(--purple-l),var(--purple))",
};

export function Button({
  variant = "green",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  const bg = VARIANT_BG[variant];
  return (
    <button
      className={`rounded-xl py-3 px-4 text-sm transition-transform active:scale-[0.97] disabled:opacity-60 cursor-pointer ${VARIANT_STYLES[variant]} ${className}`}
      style={bg ? { background: bg } : undefined}
      {...props}
    >
      {children}
    </button>
  );
}
