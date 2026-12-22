-- Restaurant Menu CMS & Admin Auth Migration (Project: oydjifktbptykdxuzwha)

-- 1. Menu items table
create table if not exists public.menu_items (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  category text not null,
  price numeric(10, 2) not null check (price >= 0),
  description text not null,
  image_url text not null,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_category_sort_idx
  on public.menu_items (category, sort_order asc, id desc);

create index if not exists menu_items_available_sort_idx
  on public.menu_items (is_available, sort_order asc, id desc);

create or replace function public.set_menu_items_updated_at()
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

do $$
begin
  if not exists (
    select 1 from pg_trigger where tgname = 'trg_menu_items_updated_at'
  ) then
    create trigger trg_menu_items_updated_at
      before update on public.menu_items
      for each row
      execute function public.set_menu_items_updated_at();
  end if;
end $$;

-- Read-only public access on menu_items; all mutations go through authenticated admin RPCs
alter table public.menu_items enable row level security;
grant usage on schema public to anon, authenticated;
grant select on table public.menu_items to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'menu_items' and policyname = 'menu_items_select_public'
  ) then
    create policy "menu_items_select_public"
      on public.menu_items
      for select
      to anon, authenticated
      using (true);
  end if;
end $$;

-- 2. Admin users & sessions (no direct PostgREST access)
create table if not exists public.admin_users (
  id bigint generated always as identity primary key,
  username text not null unique,
  password_hash text not null,
  display_name text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from anon, authenticated;

create table if not exists public.admin_sessions (
  token_hash text primary key,
  admin_user_id bigint not null references public.admin_users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists admin_sessions_user_idx
  on public.admin_sessions (admin_user_id);

create index if not exists admin_sessions_expires_idx
  on public.admin_sessions (expires_at);

alter table public.admin_sessions enable row level security;
revoke all on table public.admin_sessions from anon, authenticated;

-- 3. Admin authentication & menu mutation RPCs
create or replace function public.admin_login(p_username text, p_password text)
returns table (
  token text,
  username text,
  display_name text,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user public.admin_users%rowtype;
  v_token text;
  v_token_hash text;
  v_expires timestamptz;
begin
  select *
    into v_user
    from public.admin_users
   where lower(admin_users.username) = lower(trim(coalesce(p_username, '')))
   limit 1;

  if not found then
    return;
  end if;

  if extensions.crypt(coalesce(p_password, ''), v_user.password_hash) <> v_user.password_hash then
    return;
  end if;

  v_token := encode(extensions.gen_random_bytes(32), 'hex');
  v_token_hash := encode(extensions.digest(v_token, 'sha256'), 'hex');
  v_expires := now() + interval '7 days';

  insert into public.admin_sessions (token_hash, admin_user_id, expires_at)
  values (v_token_hash, v_user.id, v_expires);

  return query select v_token, v_user.username, v_user.display_name, v_expires;
end;
$$;

create or replace function public.admin_verify_session(p_token text)
returns table (
  valid boolean,
  admin_id bigint,
  username text,
  display_name text,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token_hash text;
begin
  if coalesce(trim(p_token), '') = '' then
    return query select false, null::bigint, null::text, null::text, null::timestamptz;
    return;
  end if;

  v_token_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');

  return query
  select
    true,
    u.id,
    u.username,
    u.display_name,
    s.expires_at
  from public.admin_sessions s
  join public.admin_users u on u.id = s.admin_user_id
  where s.token_hash = v_token_hash
    and s.expires_at > now()
  limit 1;

  if not found then
    return query select false, null::bigint, null::text, null::text, null::timestamptz;
  end if;
end;
$$;

create or replace function public.admin_logout(p_token text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token_hash text;
begin
  if coalesce(trim(p_token), '') = '' then
    return false;
  end if;

  v_token_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');
  update public.admin_sessions set expires_at = now() where token_hash = v_token_hash;
  return true;
end;
$$;

create or replace function public.admin_change_password(
  p_token text,
  p_current_password text,
  p_new_password text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token_hash text;
  v_user public.admin_users%rowtype;
begin
  if coalesce(trim(p_token), '') = '' then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  if length(coalesce(p_new_password, '')) < 6 then
    raise exception 'Password baru minimal 6 karakter' using errcode = '22023';
  end if;

  v_token_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');

  select u.*
    into v_user
    from public.admin_sessions s
    join public.admin_users u on u.id = s.admin_user_id
   where s.token_hash = v_token_hash
     and s.expires_at > now()
   limit 1;

  if not found then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  if extensions.crypt(coalesce(p_current_password, ''), v_user.password_hash) <> v_user.password_hash then
    raise exception 'Password saat ini tidak sesuai' using errcode = '42501';
  end if;

  update public.admin_users
     set password_hash = extensions.crypt(p_new_password, extensions.gen_salt('bf'))
   where id = v_user.id;

  return true;
end;
$$;

create or replace function public.admin_create_menu_item(
  p_token text,
  p_name text,
  p_slug text,
  p_category text,
  p_price numeric,
  p_description text,
  p_image_url text,
  p_is_available boolean default true,
  p_is_featured boolean default false,
  p_sort_order integer default 0
)
returns setof public.menu_items
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token_hash text;
  v_valid boolean;
begin
  if coalesce(trim(p_token), '') = '' then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  v_token_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');
  select exists (
    select 1 from public.admin_sessions
    where token_hash = v_token_hash and expires_at > now()
  ) into v_valid;

  if not v_valid then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  return query
  insert into public.menu_items (
    name, slug, category, price, description, image_url, is_available, is_featured, sort_order
  )
  values (
    p_name, p_slug, p_category, p_price, p_description, p_image_url, p_is_available, p_is_featured, p_sort_order
  )
  returning *;
end;
$$;

create or replace function public.admin_update_menu_item(
  p_token text,
  p_id bigint,
  p_name text,
  p_slug text,
  p_category text,
  p_price numeric,
  p_description text,
  p_image_url text,
  p_is_available boolean,
  p_is_featured boolean,
  p_sort_order integer
)
returns setof public.menu_items
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token_hash text;
  v_valid boolean;
begin
  if coalesce(trim(p_token), '') = '' then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  v_token_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');
  select exists (
    select 1 from public.admin_sessions
    where token_hash = v_token_hash and expires_at > now()
  ) into v_valid;

  if not v_valid then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  return query
  update public.menu_items
     set name = p_name,
         slug = p_slug,
         category = p_category,
         price = p_price,
         description = p_description,
         image_url = p_image_url,
         is_available = p_is_available,
         is_featured = p_is_featured,
         sort_order = p_sort_order
   where id = p_id
     and is_deleted = false
   returning *;
end;
$$;

create or replace function public.admin_toggle_menu_availability(
  p_token text,
  p_id bigint,
  p_is_available boolean
)
returns setof public.menu_items
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token_hash text;
  v_valid boolean;
begin
  if coalesce(trim(p_token), '') = '' then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  v_token_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');
  select exists (
    select 1 from public.admin_sessions
    where token_hash = v_token_hash and expires_at > now()
  ) into v_valid;

  if not v_valid then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  return query
  update public.menu_items
     set is_available = p_is_available
   where id = p_id
     and is_deleted = false
   returning *;
end;
$$;

create or replace function public.admin_delete_menu_item(
  p_token text,
  p_id bigint
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token_hash text;
  v_valid boolean;
  v_updated bigint;
begin
  if coalesce(trim(p_token), '') = '' then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  v_token_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');
  select exists (
    select 1 from public.admin_sessions
    where token_hash = v_token_hash and expires_at > now()
  ) into v_valid;

  if not v_valid then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  update public.menu_items
     set is_deleted = true
   where id = p_id
     and is_deleted = false
  returning id into v_updated;

  return v_updated is not null;
end;
$$;

-- 4. Storage bucket for menu images
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'menu_images_select'
  ) then
    create policy "menu_images_select"
      on storage.objects
      for select
      to anon, authenticated
      using (bucket_id = 'menu-images');
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'menu_images_insert'
  ) then
    create policy "menu_images_insert"
      on storage.objects
      for insert
      to anon, authenticated
      with check (bucket_id = 'menu-images');
  end if;
  if not exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'menu_images_update'
  ) then
    create policy "menu_images_update"
      on storage.objects
      for update
      to anon, authenticated
      using (bucket_id = 'menu-images')
      with check (bucket_id = 'menu-images');
  end if;
end $$;

-- 5. Seed initial admin user (username: admin)
insert into public.admin_users (username, password_hash, display_name)
values (
  'admin',
  extensions.crypt('PakDin#2026!', extensions.gen_salt('bf')),
  'Pak Din Admin'
)
on conflict (username) do nothing;

-- 6. Seed sample restaurant menu items
insert into public.menu_items (
  name, slug, category, price, description, image_url, is_available, is_featured, sort_order
)
values
  (
    'Nasi Lemak Ayam Goreng Berempah',
    'nasi-lemak-ayam-goreng-berempah',
    'Signature',
    13.90,
    'Fragrant coconut basmati rice served with crispy spiced fried chicken thigh, signature slow-cooked sambal, roasted peanuts, crispy anchovies, cucumber slices, and a boiled egg.',
    'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=1200&q=80',
    true,
    true,
    1
  ),
  (
    'Nasi Lemak Sambal Sotong',
    'nasi-lemak-sambal-sotong',
    'Signature',
    15.50,
    'Tender squid simmered in rich caramelized chili-onion sambal, paired with warm pandan-infused coconut rice and classic condiments.',
    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1200&q=80',
    true,
    true,
    2
  ),
  (
    'Nasi Lemak Biasa Klasik',
    'nasi-lemak-biasa-klasik',
    'Rice & Mains',
    7.50,
    'Our timeless daily classic: steamed coconut milk rice with house sambal, crispy ikan bilis, toasted peanuts, cucumber, and hard-boiled egg.',
    'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80',
    true,
    false,
    3
  ),
  (
    'Ayam Rendang Tok',
    'ayam-rendang-tok',
    'Sides & Sambal',
    9.90,
    'Slow-braised chicken in toasted coconut kerisik, lemongrass, galangal, and aromatic spices. Rich, smoky, and perfect as an add-on.',
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    true,
    true,
    4
  ),
  (
    'Teh Tarik Kaw',
    'teh-tarik-kaw',
    'Drinks',
    4.50,
    'Pulled Malaysian black tea brewed strong and blended with creamy condensed milk for a smooth, frothy finish. Available hot or iced.',
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=80',
    true,
    false,
    5
  ),
  (
    'Kuih Seri Muka Pandan',
    'kuih-seri-muka-pandan',
    'Desserts',
    5.50,
    'Steamed two-layer heritage dessert featuring savory glutinous rice topped with silky pandan custard.',
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=80',
    true,
    false,
    6
  )
on conflict (slug) do nothing;
