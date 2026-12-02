/**
 * Nasi Lemak Pak Din - Supabase Integration
 * Menghubungkan frontend statis dengan project Supabase untuk katalog menu & pencatatan pesanan.
 */

const PakDinSupabase = (() => {
  let client = null;

  /**
   * Inisialisasi client Supabase menggunakan Project URL dan Publishable Key dari CONFIG.
   */
  function getClient() {
    if (client) return client;

    if (
      typeof window !== "undefined" &&
      window.supabase &&
      typeof window.supabase.createClient === "function" &&
      typeof CONFIG !== "undefined" &&
      CONFIG.supabase &&
      CONFIG.supabase.url &&
      CONFIG.supabase.publishableKey
    ) {
      client = window.supabase.createClient(
        CONFIG.supabase.url,
        CONFIG.supabase.publishableKey
      );
      return client;
    }

    return null;
  }

  /**
   * Mengambil daftar menu aktif dari tabel `menu_items` di Supabase.
   * Mengembalikan array menu terformat, atau null jika tabel belum tersedia / gagal.
   */
  async function fetchMenuItems() {
    const sb = getClient();
    if (!sb) return null;

    try {
      const { data, error } = await sb
        .from("menu_items")
        .select("*")
        .eq("is_available", true)
        .order("sort_order", { ascending: true });

      if (error || !Array.isArray(data) || data.length === 0) {
        return null;
      }

      return data.map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        categoryLabel:
          row.category_label ||
          (row.category === "makanan" ? "Makanan" : "Minuman"),
        price: Number(row.price),
        badge: row.badge || "",
        isFavorite: Boolean(row.is_favorite),
        description: row.description || "",
        image: row.image || "assets/img/nasi-lemak-chicken.svg",
        photoUrl: row.photo_url || "",
        prepTime: row.prep_time || "5-10 menit"
      }));
    } catch (err) {
      console.warn("[Supabase] Fallback ke data menu lokal:", err.message);
      return null;
    }
  }

  /**
   * Menyimpan riwayat pesanan ke tabel `orders` di Supabase.
   * Gagal diam-diam (non-blocking) agar alur order WhatsApp pelanggan tetap lancar.
   */
  async function saveOrder(orderPayload) {
    const sb = getClient();
    if (!sb) return { ok: false, reason: "Supabase client belum siap" };

    try {
      const { data, error } = await sb
        .from("orders")
        .insert([
          {
            customer_name: orderPayload.customerName,
            customer_unit: orderPayload.customerUnit,
            notes: orderPayload.notes,
            items: orderPayload.items,
            subtotal: orderPayload.subtotal,
            discount_code: orderPayload.discountCode || null,
            discount_amount: orderPayload.discountAmount || 0,
            total: orderPayload.total,
            status: "pending"
          }
        ])
        .select("id")
        .single();

      if (error) {
        console.warn("[Supabase] Gagal menyimpan pesanan:", error.message);
        return { ok: false, error };
      }

      return { ok: true, id: data ? data.id : null };
    } catch (err) {
      console.warn("[Supabase] Error saat menyimpan pesanan:", err.message);
      return { ok: false, error: err };
    }
  }

  return {
    getClient,
    fetchMenuItems,
    saveOrder
  };
})();
