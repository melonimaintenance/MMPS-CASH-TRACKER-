import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/ui/BottomNav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Defense in depth: proxy.ts already gates this route group, but every
  // Server Component/Action re-checks the session rather than trusting the
  // proxy alone (see Next.js data-security guidance).
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex-1 flex flex-col">
      <div
        className="flex-1 overflow-y-auto"
        style={{
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "calc(62px + env(safe-area-inset-bottom) + 16px)",
        }}
      >
        <div className="max-w-[480px] mx-auto px-3.5 pt-4">
          <div className="flex items-center justify-between mb-2.5">
            <div
              className="text-xl font-extrabold uppercase tracking-wide leading-tight"
              style={{
                background: "linear-gradient(135deg,#fff,#A8E063)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              Meloni
              <br />
              <span className="text-base">Maintenance</span>
            </div>
            <Link
              href="/settings"
              className="text-muted font-mono text-[9px] uppercase tracking-widest text-right"
            >
              ⚙️
              <br />
              Settings
            </Link>
          </div>
          {children}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
