"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard", icon: "📊", label: "Home" },
  { href: "/jobs", icon: "📋", label: "Jobs" },
  { href: "/clients", icon: "👤", label: "Clients" },
  { href: "/services", icon: "🌿", label: "Services" },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div
      className="fixed bottom-0 left-0 right-0 flex items-start justify-around z-[500] backdrop-blur-md border-t border-edge"
      style={{
        height: "calc(62px + env(safe-area-inset-bottom))",
        paddingTop: "8px",
        paddingBottom: "env(safe-area-inset-bottom)",
        background: "rgba(10,21,37,.96)",
      }}
    >
      {TABS.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(tab.href + "/");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-2.5 min-w-[60px] font-mono text-[8px] tracking-wider uppercase transition-colors ${
              active ? "text-lime" : "text-muted"
            }`}
          >
            <span className="text-[22px] leading-tight">{tab.icon}</span>
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
