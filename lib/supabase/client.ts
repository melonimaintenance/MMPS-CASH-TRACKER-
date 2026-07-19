import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/types/database";

// Supabase projects created since mid-2025 issue a "publishable" key
// (sb_publishable_...) instead of the legacy anon JWT; either works here.
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export function createClient() {
  return createBrowserClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, SUPABASE_KEY);
}
