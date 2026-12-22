"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import {
  createMenuItem,
  deleteMenuItem,
  generateMenuSlug,
  getMenuItemById,
  toggleMenuAvailability,
  updateMenuItem,
} from "@/lib/menu";

export type MenuActionResponse = {
  success: boolean;
  message?: string;
  error?: string;
  slug?: string;
};

function parseMenuFormData(formData: FormData) {
  const name = (formData.get("name") as string)?.trim() || "";
  const category = (formData.get("category") as string)?.trim() || "";
  const priceRaw = (formData.get("price") as string)?.trim() || "";
  const description = (formData.get("description") as string)?.trim() || "";
  const image_url = (formData.get("image_url") as string)?.trim() || "";
  const is_available = formData.get("is_available") === "true";
  const is_featured = formData.get("is_featured") === "true";
  const sortOrderRaw = (formData.get("sort_order") as string)?.trim() || "0";

  const price = Number(priceRaw);
  const sort_order = Number.isFinite(Number(sortOrderRaw))
    ? Math.trunc(Number(sortOrderRaw))
    : 0;

  return {
    name,
    category,
    price,
    priceRaw,
    description,
    image_url,
    is_available,
    is_featured,
    sort_order,
  };
}

function validateMenuInput(parsed: ReturnType<typeof parseMenuFormData>): string | null {
  if (!parsed.name) return "Menu item name is required.";
  if (!parsed.category) return "Category is required.";
  if (!parsed.priceRaw || !Number.isFinite(parsed.price) || parsed.price < 0) {
    return "Please enter a valid non-negative price.";
  }
  if (!parsed.description) return "Description is required.";
  if (!parsed.image_url) return "Dish image URL or upload is required.";
  return null;
}

export async function createMenuItemAction(
  _prevState: MenuActionResponse | null,
  formData: FormData
): Promise<MenuActionResponse> {
  try {
    const session = await getAdminSession();
    if (!session) {
      return { success: false, error: "Unauthorized. Please sign in again." };
    }

    const parsed = parseMenuFormData(formData);
    const validationError = validateMenuInput(parsed);
    if (validationError) {
      return { success: false, error: validationError };
    }

    const slug = generateMenuSlug(parsed.name);

    const item = await createMenuItem(session.token, {
      name: parsed.name,
      slug,
      category: parsed.category,
      price: Number(parsed.price.toFixed(2)),
      description: parsed.description,
      image_url: parsed.image_url,
      is_available: parsed.is_available,
      is_featured: parsed.is_featured,
      sort_order: parsed.sort_order,
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/menu/${item.slug}`);

    return {
      success: true,
      message: "Menu item created successfully!",
      slug: item.slug,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create menu item.";
    return { success: false, error: message };
  }
}

export async function updateMenuItemAction(
  id: number,
  _prevState: MenuActionResponse | null,
  formData: FormData
): Promise<MenuActionResponse> {
  try {
    const session = await getAdminSession();
    if (!session) {
      return { success: false, error: "Unauthorized. Please sign in again." };
    }

    const parsed = parseMenuFormData(formData);
    const validationError = validateMenuInput(parsed);
    if (validationError) {
      return { success: false, error: validationError };
    }

    const existing = await getMenuItemById(id);
    if (!existing) {
      return { success: false, error: "Menu item not found." };
    }

    const updated = await updateMenuItem(session.token, id, {
      name: parsed.name,
      slug: existing.slug,
      category: parsed.category,
      price: Number(parsed.price.toFixed(2)),
      description: parsed.description,
      image_url: parsed.image_url,
      is_available: parsed.is_available,
      is_featured: parsed.is_featured,
      sort_order: parsed.sort_order,
    });

    if (!updated) {
      return { success: false, error: "Failed to update menu item." };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/menu/${updated.slug}`);

    return {
      success: true,
      message: "Menu item updated successfully!",
      slug: updated.slug,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update menu item.";
    return { success: false, error: message };
  }
}

export async function toggleMenuAvailabilityAction(
  id: number,
  nextAvailable: boolean
): Promise<MenuActionResponse> {
  try {
    const session = await getAdminSession();
    if (!session) {
      return { success: false, error: "Unauthorized. Please sign in again." };
    }

    const updated = await toggleMenuAvailability(session.token, id, nextAvailable);
    if (!updated) {
      return { success: false, error: "Menu item not found." };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/menu/${updated.slug}`);

    return {
      success: true,
      message: nextAvailable ? "Marked as Available" : "Marked as Sold Out",
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update availability.";
    return { success: false, error: message };
  }
}

export async function deleteMenuItemAction(
  id: number
): Promise<MenuActionResponse> {
  try {
    const session = await getAdminSession();
    if (!session) {
      return { success: false, error: "Unauthorized. Please sign in again." };
    }

    const deleted = await deleteMenuItem(session.token, id);
    if (!deleted) {
      return { success: false, error: "Menu item not found or already deleted." };
    }

    revalidatePath("/");
    revalidatePath("/admin");

    return { success: true, message: "Menu item deleted." };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete menu item.";
    return { success: false, error: message };
  }
}
