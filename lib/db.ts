import { getSupabaseServerClient } from "@/lib/supabase";

export interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  published_at: string;
  featured_image: string;
  created_at: string;
  updated_at: string;
}

function formatSupabaseError(error: { code?: string; message: string }): Error {
  if (error.code === "PGRST205" || error.code === "42P01") {
    return new Error(
      "Tabel 'public.articles' belum tersedia di Supabase. Jalankan SQL pada supabase/migrations/001_create_articles.sql di Supabase SQL Editor."
    );
  }
  return new Error(error.message);
}

export async function getAllArticles(): Promise<Article[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("published_at", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw formatSupabaseError(error);
  }

  return (data ?? []) as Article[];
}

export async function getArticleById(id: number): Promise<Article | null> {
  if (!Number.isFinite(id)) return null;

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw formatSupabaseError(error);
  }

  return (data as Article) ?? null;
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw formatSupabaseError(error);
  }

  return (data as Article) ?? null;
}

export async function createArticle(data: {
  title: string;
  slug: string;
  content: string;
  published_at: string;
  featured_image: string;
}): Promise<Article> {
  const supabase = getSupabaseServerClient();
  const { data: created, error } = await supabase
    .from("articles")
    .insert({
      title: data.title,
      slug: data.slug,
      content: data.content,
      published_at: data.published_at,
      featured_image: data.featured_image,
    })
    .select()
    .single();

  if (error) {
    throw formatSupabaseError(error);
  }

  return created as Article;
}

export async function updateArticle(
  id: number,
  data: {
    title: string;
    slug: string;
    content: string;
    published_at: string;
    featured_image: string;
  }
): Promise<Article | null> {
  const supabase = getSupabaseServerClient();
  const { data: updated, error } = await supabase
    .from("articles")
    .update({
      title: data.title,
      slug: data.slug,
      content: data.content,
      published_at: data.published_at,
      featured_image: data.featured_image,
    })
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    throw formatSupabaseError(error);
  }

  return (updated as Article) ?? null;
}

export async function deleteArticle(id: number): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("articles")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    throw formatSupabaseError(error);
  }

  return (data?.length ?? 0) > 0;
}

export function generateSlug(title: string): string {
  return (
    title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "") +
    "-" +
    Math.random().toString(36).substring(2, 7)
  );
}
