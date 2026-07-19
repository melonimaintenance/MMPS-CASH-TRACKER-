import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/types/database";

// Creates a Supabase client for use in Server Components, Server Actions,
// and Route Handlers. Reads the session from the request cookies (set by
// proxy.ts) and, in mutation contexts, writes refreshed cookies back out.
// Supabase projects created since mid-2025 issue a "publishable" key
// (sb_publishable_...) instead of the legacy anon JWT; either works here.
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    SUPABASE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component render (not a Server Action or
            // Route Handler) — cookies can't be set here. proxy.ts already
            // refreshes the session cookie on every request, so this is safe
            // to ignore.
          }
        },
      },
    },
  );
}
