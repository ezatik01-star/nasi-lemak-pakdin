"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase";
import {
  clearAdminSessionCookie,
  getAdminSession,
  getAdminSessionToken,
  setAdminSessionCookie,
} from "@/lib/auth";

export type AuthActionResponse = {
  success: boolean;
  error?: string;
  message?: string;
};

export async function loginAdminAction(
  _prevState: AuthActionResponse | null,
  formData: FormData
): Promise<AuthActionResponse> {
  const username = (formData.get("username") as string)?.trim() || "";
  const password = (formData.get("password") as string) || "";
  const nextPath = (formData.get("next") as string)?.trim() || "/admin";

  if (!username || !password) {
    return { success: false, error: "Username and password are required." };
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.rpc("admin_login", {
    p_username: username,
    p_password: password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || !row.token || !row.expires_at) {
    return { success: false, error: "Invalid username or password." };
  }

  await setAdminSessionCookie(row.token, row.expires_at);

  const safeRedirect =
    nextPath.startsWith("/admin") && nextPath !== "/admin/login"
      ? nextPath
      : "/admin";

  redirect(safeRedirect);
}

export async function logoutAdminAction() {
  const token = await getAdminSessionToken();
  if (token) {
    const supabase = getSupabaseServerClient();
    await supabase.rpc("admin_logout", { p_token: token });
  }
  await clearAdminSessionCookie();
  redirect("/admin/login");
}

export async function changePasswordAction(
  _prevState: AuthActionResponse | null,
  formData: FormData
): Promise<AuthActionResponse> {
  const session = await getAdminSession();
  if (!session) {
    return { success: false, error: "Session expired. Please sign in again." };
  }

  const currentPassword = (formData.get("current_password") as string) || "";
  const newPassword = (formData.get("new_password") as string) || "";
  const confirmPassword = (formData.get("confirm_password") as string) || "";

  if (!currentPassword || !newPassword) {
    return { success: false, error: "All password fields are required." };
  }

  if (newPassword.length < 6) {
    return {
      success: false,
      error: "New password must be at least 6 characters.",
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      success: false,
      error: "New password and confirmation do not match.",
    };
  }

  const supabase = getSupabaseServerClient();
  const { error } = await supabase.rpc("admin_change_password", {
    p_token: session.token,
    p_current_password: currentPassword,
    p_new_password: newPassword,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return {
    success: true,
    message: "Password updated successfully.",
  };
}
