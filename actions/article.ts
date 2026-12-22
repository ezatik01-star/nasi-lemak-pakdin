"use server";

import { revalidatePath } from "next/cache";
import {
  createArticle,
  updateArticle,
  deleteArticle,
  generateSlug,
  getArticleById,
} from "@/lib/db";

export type ActionResponse = {
  success: boolean;
  message?: string;
  error?: string;
  slug?: string;
};

export async function createNewArticle(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const title = (formData.get("title") as string)?.trim();
    const content = (formData.get("content") as string)?.trim();
    const published_at = (formData.get("published_at") as string)?.trim();
    const featured_image = (formData.get("featured_image") as string)?.trim();

    if (!title) {
      return { success: false, error: "Judul artikel wajib diisi" };
    }
    if (!content) {
      return { success: false, error: "Isi artikel wajib diisi" };
    }
    if (!published_at) {
      return { success: false, error: "Tanggal terbit wajib diisi" };
    }
    if (!featured_image) {
      return { success: false, error: "Featured image wajib diisi atau diunggah" };
    }

    const slug = generateSlug(title);

    const article = await createArticle({
      title,
      slug,
      content,
      published_at,
      featured_image,
    });

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/articles/${slug}`);

    return {
      success: true,
      message: "Artikel berhasil diterbitkan!",
      slug: article.slug,
    };
  } catch (error: unknown) {
    console.error("Gagal membuat artikel:", error);
    const message = error instanceof Error ? error.message : "Terjadi kesalahan";
    return { success: false, error: message };
  }
}

export async function updateExistingArticle(
  id: number,
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const title = (formData.get("title") as string)?.trim();
    const content = (formData.get("content") as string)?.trim();
    const published_at = (formData.get("published_at") as string)?.trim();
    const featured_image = (formData.get("featured_image") as string)?.trim();

    if (!title) {
      return { success: false, error: "Judul artikel wajib diisi" };
    }
    if (!content) {
      return { success: false, error: "Isi artikel wajib diisi" };
    }
    if (!published_at) {
      return { success: false, error: "Tanggal terbit wajib diisi" };
    }
    if (!featured_image) {
      return { success: false, error: "Featured image wajib diisi atau diunggah" };
    }

    const current = await getArticleById(id);
    if (!current) {
      return { success: false, error: "Artikel tidak ditemukan" };
    }

    // Keep slug if title hasn't changed significantly or regenerate if needed
    const slug = current.slug;

    const updated = await updateArticle(id, {
      title,
      slug,
      content,
      published_at,
      featured_image,
    });

    if (!updated) {
      return { success: false, error: "Gagal memperbarui artikel" };
    }

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath(`/articles/${slug}`);

    return {
      success: true,
      message: "Artikel berhasil diperbarui!",
      slug: updated.slug,
    };
  } catch (error: unknown) {
    console.error("Gagal update artikel:", error);
    const message = error instanceof Error ? error.message : "Terjadi kesalahan";
    return { success: false, error: message };
  }
}

export async function deleteArticleAction(id: number): Promise<ActionResponse> {
  try {
    const success = await deleteArticle(id);
    if (!success) {
      return { success: false, error: "Gagal menghapus artikel atau artikel tidak ada" };
    }

    revalidatePath("/");
    revalidatePath("/admin");

    return { success: true, message: "Artikel berhasil dihapus" };
  } catch (error: unknown) {
    console.error("Gagal menghapus artikel:", error);
    const message = error instanceof Error ? error.message : "Terjadi kesalahan saat menghapus artikel";
    return { success: false, error: message };
  }
}
