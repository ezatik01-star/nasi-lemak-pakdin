-- ============================================================================
-- NASI LEMAK PAK DIN - SUPABASE DATABASE SCHEMA
-- Jalankan script ini di Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Tabel Menu (menu_items)
CREATE TABLE IF NOT EXISTS public.menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('makanan', 'minuman')),
  category_label TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  badge TEXT,
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  image TEXT,
  photo_url TEXT,
  prep_time TEXT,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Pesanan (orders)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_unit TEXT,
  notes TEXT,
  items JSONB NOT NULL,
  subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
  discount_code TEXT,
  discount_amount INTEGER NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  total INTEGER NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Aktifkan Row Level Security (RLS)
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Policy: Publik (anon) boleh membaca menu yang tersedia
DROP POLICY IF EXISTS "Public can read available menu items" ON public.menu_items;
CREATE POLICY "Public can read available menu items"
  ON public.menu_items
  FOR SELECT
  TO anon, authenticated
  USING (is_available = TRUE);

-- Policy: Publik (anon) boleh mengirim pesanan baru
DROP POLICY IF EXISTS "Public can insert orders" ON public.orders;
CREATE POLICY "Public can insert orders"
  ON public.orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

-- 4. Seed Data Awal (5 Menu Nasi Lemak Pak Din)
INSERT INTO public.menu_items (
  id, name, category, category_label, price, badge, is_favorite, description, image, photo_url, prep_time, is_available, sort_order
) VALUES
  (
    'nl-chicken-egg',
    'Nasi Lemak + Chicken + Egg',
    'makanan',
    'Makanan',
    38000,
    'Best Seller',
    TRUE,
    'Menu signature paling laris! Nasi lemak kukus santan & pandan wangi, ayam goreng rempah berempah gurih renyah, telur rebus, sambal bilis pedas manis otentik, timun, kacang & ikan bilis.',
    'assets/img/nasi-lemak-chicken.svg',
    'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=700&q=80',
    '5-10 menit',
    TRUE,
    1
  ),
  (
    'nl-egg',
    'Nasi Lemak + Egg',
    'makanan',
    'Makanan',
    24000,
    'Klasik Hemat',
    FALSE,
    'Pilihan sarapan dan makan siang praktis bernutrisi. Nasi gurih pandan santan berlimpah sambal bilis khas Pak Din, disajikan dengan telur rebus segar, irisan timun, kacang goreng, dan ikan bilis garing.',
    'assets/img/nasi-lemak-egg.svg',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80',
    '3-5 menit',
    TRUE,
    2
  ),
  (
    'teh-tarik',
    'Teh Tarik',
    'minuman',
    'Minuman',
    15000,
    'Khas Melayu',
    TRUE,
    'Teh hitam pekat premium berbusa lembut khas kopitiam Melayu, ditarik sempurna dengan susu kental manis gurih legit. Pas dinikmati hangat atau dengan es batu segar.',
    'assets/img/teh-tarik.svg',
    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=80',
    '2-3 menit',
    TRUE,
    3
  ),
  (
    'coffee',
    'Coffee (Kopi O / Kopi Susu)',
    'minuman',
    'Minuman',
    15000,
    'Booster Kerja',
    FALSE,
    'Kopi robusta aromatik seduh tradisional kopitiam dengan aroma sangrai mendalam. Teman setia pengusir kantuk untuk rapat & kerja harian di K-Link Tower.',
    'assets/img/coffee.svg',
    'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
    '2-3 menit',
    TRUE,
    4
  ),
  (
    'iced-sweet-tea',
    'Iced Sweet Tea',
    'minuman',
    'Minuman',
    8000,
    'Segar Dingin',
    FALSE,
    'Es teh manis segar pelepas dahaga, diseduh dari daun teh wangi berkualitas dengan takaran manis pas dan es batu melimpah. Segar seketika di siang terik Jakarta.',
    'assets/img/iced-tea.svg',
    'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80',
    '1-2 menit',
    TRUE,
    5
  )
ON CONFLICT (id) DO NOTHING;
