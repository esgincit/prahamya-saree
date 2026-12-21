import { createBrowserClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

// The project does not generate database types; keeping the client loosely typed
// avoids `never` inference in supabase-js v2.121 while app-level types stay strict.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabase = any;

let browserClient: AnySupabase | null = null;

export function getSupabaseBrowserClient(): AnySupabase | null {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) {
    browserClient = createBrowserClient(url!, anonKey!);
  }
  return browserClient;
}
