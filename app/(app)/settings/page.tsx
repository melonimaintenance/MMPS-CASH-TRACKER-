import { createClient } from "@/lib/supabase/server";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { signOut } from "./actions";
import Link from "next/link";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="pb-4">
      <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-3">Settings</div>

      <GlassCard className="p-4 mb-4">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted mb-1">Signed in as</div>
        <div className="text-sm font-semibold">{user?.email}</div>
      </GlassCard>

      <GlassCard className="p-4 mb-4">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted mb-1">Google Calendar</div>
        <div className="text-sm text-muted">Not connected yet — coming in a future update.</div>
      </GlassCard>

      <GlassCard className="p-4 mb-4">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted mb-1">Gmail</div>
        <div className="text-sm text-muted">Not connected yet — coming in a future update.</div>
      </GlassCard>

      <Link href="/import" className="block mb-4">
        <GlassCard className="p-4">
          <div className="text-sm font-semibold">Import old job history →</div>
          <div className="text-xs text-muted mt-1">
            Bring in jobs exported from the previous cash-flow tracker.
          </div>
        </GlassCard>
      </Link>

      <form action={signOut}>
        <Button type="submit" variant="cancel" className="w-full">
          Sign out
        </Button>
      </form>
    </div>
  );
}
