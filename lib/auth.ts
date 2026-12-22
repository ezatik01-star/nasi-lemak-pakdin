import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase";

export const ADMIN_COOKIE_NAME = "pakdin_admin_session";

export interface AdminSession {
  token: string;
  adminId: number;
  username: string;
  displayName: string;
  expiresAt: string;
}

export async function getAdminSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_COOKIE_NAME)?.value ?? null;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const token = await getAdminSessionToken();
  if (!token) return null;

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.rpc("admin_verify_session", {
    p_token: token,
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  const row = data[0] as {
    valid: boolean;
    admin_id: number | null;
    username: string | null;
    display_name: string | null;
    expires_at: string | null;
  };

  if (!row.valid || !row.admin_id || !row.username || !row.display_name || !row.expires_at) {
    return null;
  }

  return {
    token,
    adminId: row.admin_id,
    username: row.username,
    displayName: row.display_name,
    expiresAt: row.expires_at,
  };
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export async function setAdminSessionCookie(token: string, expiresAt: string) {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}
