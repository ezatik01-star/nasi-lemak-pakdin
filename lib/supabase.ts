import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Public Supabase client defaults (safe to expose client-side under RLS;
// overridden automatically when NEXT_PUBLIC_SUPABASE_* env vars are set in Vercel/.env.local).
const DEFAULT_SUPABASE_URL = "https://oydjifktbptykdxuzwha.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_B_OVdXTQKqNmioWwiR0qUA_ca7l4m1A";

export function getSupabaseConfig(): { url: string; publishableKey: string } {
  const rawUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL;
  const publishableKey =
    (
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )?.trim() || DEFAULT_SUPABASE_PUBLISHABLE_KEY;

  const url = rawUrl.replace(/\/+$/, "");
  return { url, publishableKey };
}

let cachedClient: SupabaseClient | null = null;
let cachedServerClient: SupabaseClient | null = null;

/**
 * Returns a shared Supabase client configured with the project URL and publishable key.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!cachedClient) {
    const { url, publishableKey } = getSupabaseConfig();
    cachedClient = createClient(url, publishableKey);
  }
  return cachedClient;
}

/**
 * Returns a server-side Supabase client. Uses SUPABASE_SECRET_KEY (or legacy
 * SUPABASE_SERVICE_ROLE_KEY) when available, otherwise falls back to the publishable key.
 */
export function getSupabaseServerClient(): SupabaseClient {
  if (!cachedServerClient) {
    const { url, publishableKey } = getSupabaseConfig();
    const serverKey =
      process.env.SUPABASE_SECRET_KEY ??
      process.env.SUPABASE_SERVICE_ROLE_KEY ??
      publishableKey;
    cachedServerClient = createClient(url, serverKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return cachedServerClient;
}
