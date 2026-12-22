-- WartaCMS Supabase Schema Migration
-- Run this in Supabase Dashboard -> SQL Editor (for project oydjifktbptykdxuzwha)

-- 1. Create articles table
create table if not exists public.articles (
  id bigint generated always as identity primary key,
  title text not null,
  slug text not null unique,
  content text not null,
  published_at date not null,
  featured_image text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Index for homepage & admin listing order
create index if not exists articles_published_at_id_idx
  on public.articles (published_at desc, id desc);

-- 3. Auto-update updated_at timestamp on row update
create or replace function public.set_articles_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row
  execute function public.set_articles_updated_at();

-- 4. Enable Row Level Security (RLS)
alter table public.articles enable row level security;

-- 5. Grant Data API table access
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.articles to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- 6. RLS policies
-- NOTE: Because WartaCMS /admin does not have authentication yet, these policies
-- allow anon + authenticated read/write. Once you add Supabase Auth or set
-- SUPABASE_SECRET_KEY on the server, restrict insert/update/delete policies to
-- authenticated users or remove anon write policies.
drop policy if exists "articles_select_public" on public.articles;
create policy "articles_select_public"
  on public.articles
  for select
  to anon, authenticated
  using (true);

drop policy if exists "articles_insert_public" on public.articles;
create policy "articles_insert_public"
  on public.articles
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "articles_update_public" on public.articles;
create policy "articles_update_public"
  on public.articles
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "articles_delete_public" on public.articles;
create policy "articles_delete_public"
  on public.articles
  for delete
  to anon, authenticated
  using (true);

-- 7. Optional: Public storage bucket for uploaded featured images
insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do nothing;

drop policy if exists "article_images_select" on storage.objects;
create policy "article_images_select"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'article-images');

drop policy if exists "article_images_insert" on storage.objects;
create policy "article_images_insert"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'article-images');

drop policy if exists "article_images_update" on storage.objects;
create policy "article_images_update"
  on storage.objects
  for update
  to anon, authenticated
  using (bucket_id = 'article-images')
  with check (bucket_id = 'article-images');

-- 8. Seed initial sample articles (idempotent)
insert into public.articles (title, slug, content, published_at, featured_image)
values
  (
    'Memulai Belajar Next.js dan Tailwind CSS',
    'memulai-belajar-nextjs-dan-tailwind-css',
    'Next.js adalah framework React modern yang menyediakan kemampuan server-side rendering, routing yang mudah, dan integrasi Tailwind CSS yang cepat. Dengan Next.js, Anda dapat membangun aplikasi web dengan performa tinggi dan ramah SEO.',
    current_date,
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80'
  ),
  (
    'Panduan Praktis Database Supabase untuk Web Developer',
    'panduan-praktis-database-supabase-untuk-web-developer',
    'Supabase adalah platform backend open-source berbasis PostgreSQL yang menyediakan database relasional, autentikasi, storage, dan REST API instan. Sangat cocok untuk aplikasi modern berbasis Next.js.',
    current_date,
    'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=80'
  )
on conflict (slug) do nothing;
