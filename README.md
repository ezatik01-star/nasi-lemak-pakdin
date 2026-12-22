# WartaCMS - Content Management System Artikel

Aplikasi **Content Management System (CMS) Artikel** modern yang dibangun menggunakan **Next.js**, database **SQLite**, dan **Tailwind CSS**.

---

## 🌟 Fitur Utama

Sesuai kebutuhan spesifikasi, CMS ini mengelola 4 elemen utama:
1. **Judul Artikel** (`title`)
2. **Isi Artikel** (`content`) - Mendukung format teks paragraf, subjudul (H2/H3), kutipan (*quote*), dan *bullet list* dengan editor tab **Tulis** dan **Pratinjau langsung**.
3. **Tanggal Terbit** (`published_at`) - Pemilih tanggal interaktif dengan format lokal Indonesia.
4. **Featured Image** (`featured_image`) - Mendukung dua opsi:
   - **Upload File**: Mengunggah langsung gambar dari komputer (JPG, PNG, WebP) ke server (`/public/uploads/`).
   - **Link URL**: Memasukkan link gambar eksternal (Unsplash, CDN) dilengkapi tombol contoh gambar siap pakai (*presets*).
   - *Live Preview* gambar secara langsung.

### Fitur Tambahan:
- 📱 **Tampilan Publik & Pembaca**: Halaman beranda dengan kartu artikel modern, pencarian artikel instan (*search bar*), dan halaman detail bacaan artikel (`/articles/[slug]`).
- 🛠️ **Dashboard Admin CMS**: Tabel daftar artikel, statistik artikel, aksi edit dan hapus (dengan modal konfirmasi).
- ⚡ **Database SQLite Bawaan Node.js**: Menggunakan modul bawaan `node:sqlite` tanpa ketergantungan driver C++ eksternal, sangat cepat dan tersimpan dalam satu file lokal (`data/articles.db`).

---

## 🚀 Cara Menjalankan

1. **Jalankan Development Server**:
   ```bash
   npm run dev
   ```

2. **Buka di Browser**:
   - Beranda Pembaca: [http://localhost:3000](http://localhost:3000)
   - Dashboard Admin CMS: [http://localhost:3000/admin](http://localhost:3000/admin)
   - Tambah Artikel Baru: [http://localhost:3000/admin/new](http://localhost:3000/admin/new)

---

## 📁 Struktur Direktori

```text
├── actions/
│   └── article.ts             # Server Actions (Create, Update, Delete)
├── app/
│   ├── admin/
│   │   ├── edit/[id]/page.tsx # Halaman Edit Artikel
│   │   ├── new/page.tsx       # Halaman Tambah Artikel Baru
│   │   ├── layout.tsx         # Layout Admin
│   │   └── page.tsx           # Dashboard Admin CMS
│   ├── api/
│   │   └── upload/route.ts    # Endpoint API Upload Gambar
│   ├── articles/
│   │   └── [slug]/page.tsx    # Halaman Detail Baca Artikel
│   ├── globals.css            # Tailwind CSS v4 styling
│   ├── layout.tsx             # Root layout (Navbar & Footer)
│   └── page.tsx               # Halaman Beranda (List & Search Artikel)
├── components/
│   ├── ArticleCard.tsx        # Komponen kartu artikel
│   ├── ArticleForm.tsx        # Form artikel interaktif (Create/Edit)
│   ├── DeleteArticleButton.tsx# Tombol hapus dengan konfirmasi
│   ├── Footer.tsx             # Komponen footer
│   ├── Navbar.tsx             # Komponen navigasi atas
│   └── SearchInput.tsx        # Input pencarian artikel
├── data/
│   └── articles.db            # Database SQLite
└── lib/
    └── db.ts                  # Koneksi SQLite & fungsi query data
```

---

## 🗄️ Skema Database SQLite

Database disimpan di `data/articles.db` dengan tabel `articles`:

```sql
CREATE TABLE articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  published_at TEXT NOT NULL,
  featured_image TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```
