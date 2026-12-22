import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function getSupabaseConfig(): { url: string; publishableKey: string } {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!rawUrl || !publishableKey) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }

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
