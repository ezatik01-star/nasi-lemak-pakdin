import { getSupabaseServerClient } from "@/lib/supabase";

export interface MenuItem {
  id: number;
  name: string;
  slug: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export const MENU_CATEGORIES = [
  "Signature",
  "Rice & Mains",
  "Sides & Sambal",
  "Drinks",
  "Desserts",
] as const;

export function formatPrice(price: number): string {
  return `RM ${Number(price).toFixed(2)}`;
}

export function generateMenuSlug(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "menu"}-${Math.random().toString(36).substring(2, 7)}`;
}

function normalizeMenuItem(row: Record<string, unknown>): MenuItem {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category: String(row.category),
    price: Number(row.price),
    description: String(row.description),
    image_url: String(row.image_url),
    is_available: Boolean(row.is_available),
    is_featured: Boolean(row.is_featured),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function getAllMenuItems(): Promise<MenuItem[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => normalizeMenuItem(row as Record<string, unknown>));
}

export async function getMenuItemById(id: number): Promise<MenuItem | null> {
  if (!Number.isFinite(id)) return null;

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? normalizeMenuItem(data as Record<string, unknown>) : null;
}

export async function getMenuItemBySlug(slug: string): Promise<MenuItem | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("slug", slug)
    .eq("is_deleted", false)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? normalizeMenuItem(data as Record<string, unknown>) : null;
}

export async function createMenuItem(
  token: string,
  data: {
    name: string;
    slug: string;
    category: string;
    price: number;
    description: string;
    image_url: string;
    is_available: boolean;
    is_featured: boolean;
    sort_order: number;
  }
): Promise<MenuItem> {
  const supabase = getSupabaseServerClient();
  const { data: rows, error } = await supabase.rpc("admin_create_menu_item", {
    p_token: token,
    p_name: data.name,
    p_slug: data.slug,
    p_category: data.category,
    p_price: data.price,
    p_description: data.description,
    p_image_url: data.image_url,
    p_is_available: data.is_available,
    p_is_featured: data.is_featured,
    p_sort_order: data.sort_order,
  });

  if (error) {
    throw new Error(error.message);
  }

  const created = Array.isArray(rows) ? rows[0] : rows;
  if (!created) {
    throw new Error("Failed to create menu item");
  }

  return normalizeMenuItem(created as Record<string, unknown>);
}

export async function updateMenuItem(
  token: string,
  id: number,
  data: {
    name: string;
    slug: string;
    category: string;
    price: number;
    description: string;
    image_url: string;
    is_available: boolean;
    is_featured: boolean;
    sort_order: number;
  }
): Promise<MenuItem | null> {
  const supabase = getSupabaseServerClient();
  const { data: rows, error } = await supabase.rpc("admin_update_menu_item", {
    p_token: token,
    p_id: id,
    p_name: data.name,
    p_slug: data.slug,
    p_category: data.category,
    p_price: data.price,
    p_description: data.description,
    p_image_url: data.image_url,
    p_is_available: data.is_available,
    p_is_featured: data.is_featured,
    p_sort_order: data.sort_order,
  });

  if (error) {
    throw new Error(error.message);
  }

  const updated = Array.isArray(rows) ? rows[0] : rows;
  return updated ? normalizeMenuItem(updated as Record<string, unknown>) : null;
}

export async function toggleMenuAvailability(
  token: string,
  id: number,
  isAvailable: boolean
): Promise<MenuItem | null> {
  const supabase = getSupabaseServerClient();
  const { data: rows, error } = await supabase.rpc(
    "admin_toggle_menu_availability",
    {
      p_token: token,
      p_id: id,
      p_is_available: isAvailable,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  const updated = Array.isArray(rows) ? rows[0] : rows;
  return updated ? normalizeMenuItem(updated as Record<string, unknown>) : null;
}

export async function deleteMenuItem(
  token: string,
  id: number
): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.rpc("admin_delete_menu_item", {
    p_token: token,
    p_id: id,
  });

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(data);
}
