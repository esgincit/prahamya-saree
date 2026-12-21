import { createClient } from "@supabase/supabase-js";

// Loosely typed server client (no generated Database types in this project).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabase = any;

let cached: AnySupabase | null = null;

/**
 * Server-only Supabase client using the service role key.
 * Never import this file from a client component.
 */
export function createAdminClient(): AnySupabase {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.");
  }
  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return cached;
}
