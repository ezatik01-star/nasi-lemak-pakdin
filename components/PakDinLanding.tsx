"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Menu as MenuIcon,
  X,
  Award,
  MapPin,
  Clock,
  Tag,
  BookOpen,
  MessageCircle,
  Star,
  PlusCircle,
  CheckCircle2,
  Flame,
  Gem,
  Building2,
  Bike,
  Search,
  LayoutGrid,
  Utensils,
  Coffee,
  RotateCcw,
  Users,
  UserCheck,
  Gift,
  ClipboardCheck,
  Info,
  Map,
  ChevronRight,
  ShieldCheck,
  Trash2,
  User,
  AlertTriangle,
  XCircle,
} from "lucide-react";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
import {
  PAKDIN_CONFIG,
  PAKDIN_DEFAULT_MENU,
  formatRupiah,
  type PakDinMenuItem,
} from "@/lib/pakdin-data";
import { getSupabaseClient } from "@/lib/supabase";

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: "makanan" | "minuman";
  qty: number;
}

interface AppliedPromo {
  code: string;
  discountPercent: number;
  description: string;
}

interface ToastMessage {
  id: number;
  message: string;
  type: "success" | "warning" | "danger" | "info";
}

interface PakDinLandingProps {
  initialMenu?: PakDinMenuItem[];
}

export default function PakDinLanding({
  initialMenu = PAKDIN_DEFAULT_MENU,
}: PakDinLandingProps) {
  const [menuItems] = useState<PakDinMenuItem[]>(initialMenu);
  const [activeCategory, setActiveCategory] = useState<"all" | "makanan" | "minuman">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [promoInput, setPromoInput] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerUnit, setCustomerUnit] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [nameError, setNameError] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (message: string, type: ToastMessage["type"] = "info") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  // Hydrate persisted cart & promo, and check ?promo=KLINK10 URL param asynchronously
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedCart = localStorage.getItem("pakdin_cart");
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) setCart(parsed);
        }
        const savedPromo = localStorage.getItem("pakdin_promo");
        if (savedPromo) {
          const parsedPromo = JSON.parse(savedPromo);
          if (parsedPromo?.code === PAKDIN_CONFIG.promo.code) {
            setAppliedPromo(parsedPromo);
            setPromoInput(parsedPromo.code);
          }
        }
        const params = new URLSearchParams(window.location.search);
        const promoParam = params.get("promo");
        if (
          promoParam &&
          promoParam.toUpperCase() === PAKDIN_CONFIG.promo.code
        ) {
          const promoObj: AppliedPromo = {
            code: PAKDIN_CONFIG.promo.code,
            discountPercent: PAKDIN_CONFIG.promo.discountPercent,
            description: PAKDIN_CONFIG.promo.description,
          };
          setAppliedPromo(promoObj);
          setPromoInput(promoObj.code);
          localStorage.setItem("pakdin_promo", JSON.stringify(promoObj));
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const persistCart = useCallback(
    (nextCart: CartItem[], nextPromo: AppliedPromo | null) => {
      try {
        localStorage.setItem("pakdin_cart", JSON.stringify(nextCart));
        localStorage.setItem("pakdin_promo", JSON.stringify(nextPromo));
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const filteredMenu = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return menuItems.filter((item) => {
      const matchCategory =
        activeCategory === "all" || item.category === activeCategory;
      const matchSearch =
        q === "" ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [menuItems, activeCategory, searchQuery]);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const { subtotal, discount, total } = useMemo(() => {
    const sub = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const disc =
      appliedPromo &&
      appliedPromo.code === PAKDIN_CONFIG.promo.code &&
      sub > 0
        ? Math.round((sub * PAKDIN_CONFIG.promo.discountPercent) / 100)
        : 0;
    return {
      subtotal: sub,
      discount: disc,
      total: Math.max(0, sub - disc),
    };
  }, [cart, appliedPromo]);

  const handleAddToCart = (itemId: string) => {
    const menuItem = menuItems.find((m) => m.id === itemId);
    if (!menuItem) return;

    const existingIndex = cart.findIndex((c) => c.id === itemId);
    const nextCart =
      existingIndex > -1
        ? cart.map((c, idx) =>
            idx === existingIndex ? { ...c, qty: c.qty + 1 } : c
          )
        : [
            ...cart,
            {
              id: menuItem.id,
              name: menuItem.name,
              price: menuItem.price,
              image: menuItem.image,
              category: menuItem.category,
              qty: 1,
            },
          ];

    setCart(nextCart);
    persistCart(nextCart, appliedPromo);
    setJustAddedId(itemId);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === itemId ? null : curr));
    }, 900);
    showToast(`"${menuItem.name}" berhasil ditambahkan ke keranjang!`, "success");
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    const nextCart = cart
      .map((item) =>
        item.id === itemId ? { ...item, qty: item.qty + delta } : item
      )
      .filter((item) => item.qty > 0);
    setCart(nextCart);
    persistCart(nextCart, appliedPromo);
  };

  const handleRemoveItem = (itemId: string) => {
    const target = cart.find((i) => i.id === itemId);
    const nextCart = cart.filter((i) => i.id !== itemId);
    setCart(nextCart);
    persistCart(nextCart, appliedPromo);
    if (target) {
      showToast(`"${target.name}" dihapus dari keranjang`, "info");
    }
  };

  const handleApplyPromo = (rawCode: string) => {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) {
      showToast("Silakan masukkan kode voucher terlebih dahulu.", "warning");
      return;
    }
    if (cleaned === PAKDIN_CONFIG.promo.code) {
      const promoObj: AppliedPromo = {
        code: PAKDIN_CONFIG.promo.code,
        discountPercent: PAKDIN_CONFIG.promo.discountPercent,
        description: PAKDIN_CONFIG.promo.description,
      };
      setAppliedPromo(promoObj);
      setPromoInput(promoObj.code);
      persistCart(cart, promoObj);
      showToast(
        "Diskon 10% Komunitas K-Link Tower Berhasil Digunakan!",
        "success"
      );
    } else {
      showToast("Kode voucher tidak valid. Gunakan kode: KLINK10", "danger");
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput("");
    persistCart(cart, null);
    showToast("Voucher diskon dihapus", "info");
  };

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText(PAKDIN_CONFIG.promo.code);
      setPromoInput(PAKDIN_CONFIG.promo.code);
      showToast(
        `Kode "${PAKDIN_CONFIG.promo.code}" berhasil disalin! Silakan gunakan di keranjang belanja.`,
        "success"
      );
    } catch {
      showToast(`Gunakan kode promo: ${PAKDIN_CONFIG.promo.code}`, "info");
    }
  };

  const handleSubmitWhatsApp = () => {
    const trimmedName = customerName.trim();
    const trimmedUnit = customerUnit.trim() || "Dine-in / Ambil di Lobi";
    const trimmedNotes = orderNotes.trim() || "-";

    if (!trimmedName) {
      setNameError(true);
      showToast("Mohon lengkapi Nama Pemesan sebelum mengirim order.", "warning");
      return;
    }
    setNameError(false);

    if (cart.length === 0) {
      showToast(
        "Keranjang Anda masih kosong. Silakan pilih menu dulu.",
        "warning"
      );
      return;
    }

    let msg = `*PESANAN NASI LEMAK PAK DIN*\n`;
    msg += `_Nasi Lemak Number 1 Jakarta_\n`;
    msg += `📍 Lobby K-Link Tower, Jakarta Selatan\n`;
    msg += `====================================\n\n`;
    msg += `👤 *DATA PEMESAN:*\n`;
    msg += `• *Nama Pemesan:* ${trimmedName}\n`;
    msg += `• *Unit / Lantai:* ${trimmedUnit}\n`;
    msg += `• *Catatan Pesanan:* ${trimmedNotes}\n\n`;
    msg += `📋 *RINCIAN MENU:*\n`;
    cart.forEach((item, index) => {
      msg += `${index + 1}. *${item.name}*\n`;
      msg += `   └ ${item.qty}x @ ${formatRupiah(item.price)} = ${formatRupiah(
        item.price * item.qty
      )}\n`;
    });
    msg += `\n====================================\n`;
    msg += `💰 *RINCIAN BIAYA:*\n`;
    msg += `• Subtotal: ${formatRupiah(subtotal)}\n`;
    if (discount > 0) {
      msg += `• Diskon Voucher (KLINK10 - 10%): -${formatRupiah(discount)}\n`;
    }
    msg += `• *TOTAL AKHIR: ${formatRupiah(total)}*\n`;
    msg += `====================================\n\n`;
    msg += `Halo Pak Din, mohon konfirmasi pesanan saya di atas ya. Apakah stok menu tersedia? Terima kasih! 🙏`;

    // Simpan ke tabel `orders` Supabase di background (non-blocking) jika tersedia
    try {
      const sb = getSupabaseClient();
      void sb.from("orders").insert([
        {
          customer_name: trimmedName,
          customer_unit: trimmedUnit,
          notes: trimmedNotes,
          items: cart.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            qty: item.qty,
            subtotal: item.price * item.qty,
          })),
          subtotal,
          discount_code: discount > 0 && appliedPromo ? appliedPromo.code : null,
          discount_amount: discount,
          total,
          status: "pending",
        },
      ]);
    } catch {
      // Abaikan agar popup WhatsApp tetap terbuka lancar
    }

    const waUrl = `https://wa.me/${PAKDIN_CONFIG.whatsappNumber}?text=${encodeURIComponent(
      msg
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    showToast("Menghubungkan ke WhatsApp Pak Din... Terima kasih!", "success");
  };

  const currentYear = new Date().getFullYear();

  return (
    <div id="home" className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1D2A24]">
      {/* =================================================================
          1. NAVBAR
         ================================================================= */}
      <nav className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E2D8] py-2.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            {/* Brand Logo & Name */}
            <a
              href="#home"
              className="flex items-center gap-3 group no-underline"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/img/logo.svg"
                alt="Logo Nasi Lemak Pak Din"
                className="w-11 h-11 rounded-full shadow-sm transition-transform duration-200 group-hover:rotate-6 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="text-[1.15rem] font-extrabold text-[#1B4D3E] leading-tight tracking-tight">
                  Nasi Lemak Pak Din
                </span>
                <span className="text-[0.72rem] font-semibold text-[#D99B26] tracking-[0.08em] uppercase">
                  Number 1 Jakarta
                </span>
              </div>
            </a>

            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-1 ml-auto mr-3">
              {[
                { label: "Beranda", href: "#home", active: true },
                { label: "Menu", href: "#menu", active: false },
                { label: "Tentang & Promo", href: "#tentang", active: false },
                { label: "Lokasi", href: "#lokasi", active: false },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={`font-semibold text-[0.95rem] px-3.5 py-2 rounded-lg transition-all ${
                    link.active
                      ? "text-[#1B4D3E] bg-[#E8F2ED]"
                      : "text-[#1D2A24] hover:text-[#1B4D3E] hover:bg-[#E8F2ED]"
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Right Action Items */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label="Buka Keranjang Belanja"
                className="relative bg-[#E8F2ED] hover:bg-[#1B4D3E] text-[#1B4D3E] hover:text-white border border-[#1B4D3E]/15 rounded-full px-4 py-2 font-bold text-sm inline-flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <ShoppingBag className="w-4 h-4 text-[#D99B26]" />
                <span className="hidden sm:inline">Keranjang</span>
                <span className="bg-[#D99B26] text-[#12372C] text-xs font-extrabold px-2 py-0.5 rounded-full">
                  {totalItems}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label="Toggle navigation"
                className="lg:hidden p-1.5 text-[#1B4D3E] rounded-lg hover:bg-[#E8F2ED] transition-colors"
              >
                {mobileNavOpen ? (
                  <X className="w-7 h-7" />
                ) : (
                  <MenuIcon className="w-7 h-7" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Nav Collapse */}
          {mobileNavOpen && (
            <div className="lg:hidden pt-3 pb-2 border-t border-[#E8E2D8] mt-2.5 flex flex-col gap-1">
              {[
                { label: "Beranda", href: "#home" },
                { label: "Menu", href: "#menu" },
                { label: "Tentang & Promo", href: "#tentang" },
                { label: "Lokasi", href: "#lokasi" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="font-semibold text-sm text-[#1D2A24] hover:text-[#1B4D3E] hover:bg-[#E8F2ED] px-3 py-2 rounded-lg transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* =================================================================
          2. HERO SECTION
         ================================================================= */}
      <section
        id="hero"
        className="relative py-10 sm:py-14 overflow-hidden bg-gradient-to-b from-[#E8F2ED]/50 to-[#FAF8F5]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Hero Copywriting */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-[#E8F2ED] text-[#1B4D3E] border border-[#1B4D3E]/20 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase mb-5">
                <Award className="w-4 h-4 text-[#D99B26]" />
                <span>Authentic Malay Recipe • Jakarta</span>
              </div>

              <h1 className="text-[1.85rem] sm:text-[2.35rem] font-extrabold text-[#1B4D3E] leading-tight tracking-tight mb-4">
                Cita Rasa Gurih Legendaris <br />
                <span className="relative inline-block text-[#1B4D3E] z-10">
                  &ldquo;Nasi Lemak Number 1 Jakarta&rdquo;
                  <span className="absolute left-0 bottom-1 w-full h-2 bg-[#D99B26]/35 rounded -z-10" />
                </span>
              </h1>

              <p className="text-[1.05rem] text-[#5F7168] max-w-[540px] mx-auto lg:mx-0 mb-6 leading-relaxed">
                Aroma pulen daun pandan dan santan segar berpadu dengan sambal
                bilis pedas manis khas Pak Din. Siap menyemangati sarapan dan
                makan siang Anda di K-Link Tower!
              </p>

              {/* Quick Metadata Badges */}
              <div className="flex flex-col gap-2.5 mb-7 text-left max-w-xl mx-auto lg:mx-0">
                <div className="inline-flex items-center gap-2.5 text-[0.92rem] font-semibold text-[#1D2A24]">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center bg-[#E8F2ED] text-[#1B4D3E] shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                  <span>
                    <strong>Lokasi:</strong> L Floor (Lobby), K-Link Tower, Jl.
                    Gatot Subroto, Jakarta Selatan
                  </span>
                </div>
                <div className="inline-flex items-center gap-2.5 text-[0.92rem] font-semibold text-[#1D2A24]">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center bg-[#E8F2ED] text-[#1B4D3E] shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                  </span>
                  <span>
                    <strong>Jam Buka:</strong> Senin – Jumat, 08.00 – 19.00 WIB
                    (Weekend Tutup)
                  </span>
                </div>
                <div className="inline-flex items-center gap-2.5 text-[0.92rem] font-semibold text-[#1D2A24]">
                  <span className="w-7 h-7 rounded-full flex items-center justify-center bg-[#E8F2ED] text-[#D99B26] shrink-0">
                    <Tag className="w-3.5 h-3.5" />
                  </span>
                  <span>
                    <strong>Promo Karyawan/Mahasiswa:</strong> Gunakan kode{" "}
                    <strong>KLINK10</strong> diskon 10%
                  </span>
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                <a
                  href="#menu"
                  className="bg-[#1B4D3E] hover:bg-[#12372C] text-white border-2 border-[#1B4D3E] hover:border-[#12372C] rounded-full px-6 py-2.5 font-bold text-[0.95rem] inline-flex items-center gap-2 transition-all hover:-translate-y-0.5 shadow-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Lihat Menu & Pesan</span>
                </a>
                <a
                  href={`https://wa.me/${PAKDIN_CONFIG.whatsappNumber}?text=Halo%20Pak%20Din,%20saya%20mau%20tanya%20menu%20dan%20pesan%20Nasi%20Lemak`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#D99B26] hover:bg-[#BF8216] text-[#12372C] border-2 border-[#D99B26] hover:border-[#BF8216] rounded-full px-6 py-2.5 font-extrabold text-[0.95rem] inline-flex items-center gap-2 transition-all hover:-translate-y-0.5 shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Pesan via WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Hero Featured Card Graphic */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-[22px] p-5 shadow-xl border border-[#E8E2D8] relative max-w-[440px] mx-auto transition-all duration-300 hover:-translate-y-1">
                <div className="relative rounded-[14px] overflow-hidden bg-[#FAF8F5] aspect-[4/3] group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/img/nasi-lemak-chicken.svg"
                    alt="Nasi Lemak Chicken and Egg Pak Din"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-3 right-3 bg-[#1B4D3E]/90 text-[#FAF8F5] backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border border-[#D99B26]/50">
                    <Star className="w-3.5 h-3.5 text-[#D99B26] fill-[#D99B26]" />
                    4.9/5 • Favorit Gedung
                  </span>
                </div>

                <div className="pt-4">
                  <div className="flex justify-between items-center mb-1 gap-2">
                    <h4 className="font-extrabold text-[#1B4D3E] text-lg mb-0">
                      Nasi Lemak + Chicken + Egg
                    </h4>
                    <span className="text-[#1B4D3E] font-bold text-lg whitespace-nowrap">
                      Rp 38.000
                    </span>
                  </div>
                  <p className="text-[#5F7168] text-sm mb-3.5">
                    Ayam goreng rempah renyah, telur rebus, sambal bilis pedas
                    gurih &amp; kacang garing.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAddToCart("nl-chicken-egg")}
                    className={`w-full rounded-full py-2.5 px-4 font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      justAddedId === "nl-chicken-egg"
                        ? "bg-[#12372C] text-white"
                        : "bg-[#1B4D3E] hover:bg-[#12372C] text-white"
                    }`}
                  >
                    {justAddedId === "nl-chicken-egg" ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                        <span>Masuk Keranjang!</span>
                      </>
                    ) : (
                      <>
                        <PlusCircle className="w-4 h-4" />
                        <span>Tambah ke Keranjang</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="hidden sm:inline-flex items-center gap-1.5 absolute -bottom-3.5 left-5 bg-[#D99B26] text-[#12372C] font-extrabold text-xs px-4 py-1.5 rounded-full shadow-md animate-pulse-badge">
                  <span>% Kode: KLINK10 untuk diskon 10%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          3. KEUNGGULAN / VALUE PROPOSITION
         ================================================================= */}
      <section className="py-6 bg-white border-y border-[#E8E2D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {[
              {
                icon: <Flame className="w-5 h-5" />,
                title: "Pandan Santan Asli",
                desc: "Beras pulen dimasak rempah pandan & santan kental segar setiap pagi.",
              },
              {
                icon: <Gem className="w-5 h-5" />,
                title: "Sambal Bilis Juara",
                desc: "Resep sambal tumis otentik, pedas mantap dengan paduan manis gurih.",
              },
              {
                icon: <Building2 className="w-5 h-5" />,
                title: "Lobby K-Link Tower",
                desc: "Akses super mudah di Lantai L untuk sarapan cepat maupun makan siang santai.",
              },
              {
                icon: <Bike className="w-5 h-5" />,
                title: "Dine-in & Delivery",
                desc: "Makan di tempat, takeaway ke lantai kantor, atau pesan via WhatsApp/Ojol.",
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="bg-white border border-[#E8E2D8] rounded-[14px] p-4 text-center transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-[#1B4D3E]/25"
              >
                <div className="w-12 h-12 rounded-full bg-[#E8F2ED] text-[#1B4D3E] inline-flex items-center justify-center mb-3">
                  {feat.icon}
                </div>
                <h4 className="text-base font-bold text-[#1B4D3E] mb-1">
                  {feat.title}
                </h4>
                <p className="text-[0.82rem] text-[#5F7168] leading-snug mb-0">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          4. MENU CATALOG + SEARCH & FILTER
         ================================================================= */}
      <section id="menu" className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="block text-xs font-extrabold tracking-[0.12em] text-[#D99B26] uppercase mb-2">
              Pilihan Rasa Otentik
            </span>
            <h2 className="text-2xl sm:text-[2rem] font-extrabold text-[#1B4D3E] mb-2">
              Menu Favorit Pak Din
            </h2>
            <p className="text-[#5F7168] text-[0.95rem] max-w-[580px] mx-auto">
              Dibuat hangat setiap hari dari bahan bermutu tinggi dengan harga
              terjangkau bagi para profesional dan mahasiswa di K-Link Tower.
            </p>
          </div>

          {/* Search & Category Filter Toolbar */}
          <div className="bg-white border border-[#E8E2D8] rounded-[22px] p-4 shadow-xs mb-7">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Real-time Search Input */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#5F7168] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu (misal: Ayam, Teh Tarik, Telur)..."
                  aria-label="Cari menu"
                  className="w-full h-[46px] pl-10 pr-9 rounded-full border-[1.5px] border-[#E8E2D8] bg-[#FAF8F5] text-sm font-medium focus:outline-none focus:border-[#1B4D3E] focus:bg-white focus:ring-4 focus:ring-[#1B4D3E]/10 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F7168] hover:text-red-600 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex gap-2 overflow-x-auto pb-0.5">
                {[
                  {
                    key: "all" as const,
                    label: "Semua Menu",
                    icon: <LayoutGrid className="w-3.5 h-3.5" />,
                  },
                  {
                    key: "makanan" as const,
                    label: "Makanan",
                    icon: <Utensils className="w-3.5 h-3.5" />,
                  },
                  {
                    key: "minuman" as const,
                    label: "Minuman",
                    icon: <Coffee className="w-3.5 h-3.5" />,
                  },
                ].map((cat) => {
                  const isActive = activeCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setActiveCategory(cat.key)}
                      className={`border-[1.5px] text-sm font-bold px-4 py-2 rounded-full whitespace-nowrap cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                        isActive
                          ? "bg-[#1B4D3E] border-[#1B4D3E] text-white shadow-md shadow-[#1B4D3E]/25"
                          : "bg-white border-[#E8E2D8] text-[#5F7168] hover:border-[#1B4D3E] hover:text-[#1B4D3E] hover:bg-[#E8F2ED]"
                      }`}
                    >
                      {cat.icon}
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Menu Items Dynamic Grid */}
          {filteredMenu.length === 0 ? (
            <div className="text-center py-12 px-4 bg-white rounded-[14px] border border-dashed border-[#E8E2D8]">
              <Search className="w-10 h-10 text-[#5F7168] mx-auto mb-3" />
              <h4 className="font-extrabold text-[#1B4D3E] text-xl mb-2">
                Menu Tidak Ditemukan
              </h4>
              <p className="text-[#5F7168] text-sm mb-4">
                Tidak ada menu yang sesuai dengan pencarian &ldquo;
                <strong>{searchQuery}</strong>&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
                className="inline-flex items-center gap-1.5 border-2 border-[#1B4D3E] text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-white rounded-full px-4 py-1.5 text-sm font-bold transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tampilkan Semua Menu</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMenu.map((item) => {
                const added = justAddedId === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E8E2D8] rounded-[14px] overflow-hidden flex flex-col h-full shadow-xs hover:-translate-y-1 hover:shadow-lg hover:border-[#1B4D3E]/25 transition-all duration-300 group"
                  >
                    <div className="relative w-full aspect-[16/10] bg-[#F3EFEA] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (item.photoUrl && target.src !== item.photoUrl) {
                            target.src = item.photoUrl;
                          }
                        }}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {item.badge && (
                        <span
                          className={`absolute top-2.5 left-2.5 text-[0.72rem] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm ${
                            item.isFavorite
                              ? "bg-[#D99B26] text-[#12372C]"
                              : "bg-[#1B4D3E] text-white"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      <span className="absolute top-2.5 right-2.5 bg-white/90 text-[#1B4D3E] text-[0.7rem] font-bold px-2.5 py-1 rounded-full backdrop-blur-xs inline-flex items-center gap-1">
                        {item.category === "makanan" ? (
                          <Utensils className="w-3 h-3" />
                        ) : (
                          <Coffee className="w-3 h-3" />
                        )}
                        {item.categoryLabel}
                      </span>
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="text-[1.15rem] font-extrabold text-[#1B4D3E] mb-1.5 leading-snug">
                        {item.name}
                      </h3>
                      <p className="text-[0.84rem] text-[#5F7168] leading-relaxed mb-4 flex-1">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between pt-3.5 border-t border-[#E8E2D8] gap-2">
                        <span className="text-[1.18rem] font-extrabold text-[#1B4D3E]">
                          {formatRupiah(item.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(item.id)}
                          aria-label={`Tambah ${item.name} ke keranjang`}
                          className={`rounded-full px-4 py-2 font-bold text-sm inline-flex items-center gap-1.5 border-[1.5px] border-[#1B4D3E] transition-all cursor-pointer active:scale-95 ${
                            added
                              ? "bg-[#1B4D3E] text-white"
                              : "bg-[#E8F2ED] text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-white"
                          }`}
                        >
                          {added ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                              <span>Masuk!</span>
                            </>
                          ) : (
                            <>
                              <PlusCircle className="w-4 h-4" />
                              <span>Tambah</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =================================================================
          5. ABOUT & BRAND STORY + PROMO BANNER (KLINK10)
         ================================================================= */}
      <section id="tentang" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Brand Story Column */}
            <div className="lg:col-span-6">
              <span className="block text-xs font-extrabold tracking-[0.12em] text-[#D99B26] uppercase mb-2">
                Kisah &amp; Dedikasi UMKM
              </span>
              <h2 className="text-2xl sm:text-[2rem] font-extrabold text-[#1B4D3E] mb-3 leading-tight">
                Dari Resep Tradisi <br />
                Untuk Warga K-Link Tower
              </h2>
              <p className="text-[#5F7168] mb-3 leading-relaxed">
                <strong>Nasi Lemak Pak Din</strong> berawal dari semangat
                menghadirkan nasi lemak khas Melayu yang benar-benar otentik di
                tengah hiruk-pikuk pusat bisnis Gatot Subroto Jakarta. Kami
                percaya sarapan dan makan siang yang lezat tidak harus mahal dan
                ribet.
              </p>
              <p className="text-[#5F7168] mb-5 leading-relaxed">
                Usaha UMKM ini digerakkan dengan komitmen tinggi oleh tim yang
                berdedikasi menjaga konsistensi rasa gurih santan, harumnya daun
                pandan, dan resep sambal bilis yang digodok berjam-jam:
              </p>

              <div>
                <h5 className="font-extrabold text-sm text-[#1B4D3E] mb-2.5 inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#D99B26]" />
                  <span>Tim Pengelola Nasi Lemak Pak Din:</span>
                </h5>
                <div className="flex flex-wrap gap-2">
                  {PAKDIN_CONFIG.team.map((member) => (
                    <span
                      key={member}
                      className="inline-flex items-center gap-1.5 bg-[#FAF8F5] text-[#1D2A24] border border-[#E8E2D8] rounded-md px-3 py-1.5 text-sm font-bold"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#1B4D3E]" />
                      <span>{member}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Promo Banner Column (KLINK10) */}
            <div className="lg:col-span-6">
              <div className="bg-gradient-to-br from-[#1B4D3E] to-[#113429] rounded-[22px] text-[#FAF8F5] p-6 sm:p-9 relative overflow-hidden shadow-xl border-2 border-[#D99B26]/30">
                <div className="absolute -top-14 -right-14 w-56 h-56 rounded-full bg-[#D99B26]/15 blur-2xl pointer-events-none" />

                <span className="inline-flex items-center gap-1.5 bg-[#D99B26] text-[#12372C] font-extrabold text-xs px-3.5 py-1.5 rounded-full mb-4 tracking-wider uppercase">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Promo Spesial Komunitas</span>
                </span>

                <h3 className="font-extrabold text-white text-2xl sm:text-[1.75rem] mb-2 leading-snug">
                  Diskon 10% Karyawan &amp; Mahasiswa K-Link Tower
                </h3>
                <p className="text-white/75 text-sm leading-relaxed">
                  Cukup tunjukkan ID Card gedung atau masukkan kode promo di
                  keranjang online Anda saat checkout untuk menikmati potongan
                  langsung 10%!
                </p>

                <div className="bg-white/10 backdrop-blur-md border-[1.5px] border-dashed border-[#D99B26] rounded-[14px] p-5 mt-6 flex flex-col gap-3">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <small className="text-white/65 text-xs uppercase block font-bold">
                        Kode Promo Anda:
                      </small>
                      <span className="font-mono text-2xl sm:text-3xl font-black text-[#D99B26] tracking-[0.15em]">
                        {PAKDIN_CONFIG.promo.code}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCopyPromo}
                        className="bg-[#D99B26] hover:bg-white text-[#12372C] hover:text-[#1B4D3E] rounded-full px-4 py-2 font-extrabold text-sm inline-flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Salin Kode</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleApplyPromo(PAKDIN_CONFIG.promo.code);
                          setCartOpen(true);
                        }}
                        className="border border-white/60 hover:bg-white hover:text-[#1B4D3E] text-white rounded-full px-4 py-2 font-bold text-sm inline-flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Pakai Sekarang</span>
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-white/10 pt-2.5 flex items-center gap-1.5 text-white/65 text-xs">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Berlaku setiap hari kerja (Senin–Jumat) tanpa minimum
                      belanja di booth Lobi K-Link Tower.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          6. LOCATION & OPERATIONAL HOURS SECTION
         ================================================================= */}
      <section id="lokasi" className="py-14 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="block text-xs font-extrabold tracking-[0.12em] text-[#D99B26] uppercase mb-2">
              Temukan Kami
            </span>
            <h2 className="text-2xl sm:text-[2rem] font-extrabold text-[#1B4D3E] mb-2">
              Lokasi &amp; Jam Operasional
            </h2>
            <p className="text-[#5F7168] text-[0.95rem] max-w-[580px] mx-auto">
              Kunjungi booth Nasi Lemak Pak Din di Lantai L (Lobby) K-Link Tower
              Jakarta Selatan untuk dine-in hangat atau bungkus cepat.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Address & Details Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-[#E8E2D8] rounded-[22px] p-7 shadow-md h-full flex flex-col justify-between">
                <div>
                  <div className="flex gap-4 mb-6">
                    <div className="w-11 h-11 rounded-full bg-[#E8F2ED] text-[#1B4D3E] flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-[#1B4D3E] mb-1">
                        Alamat Lengkap
                      </h4>
                      <p className="text-sm text-[#5F7168] leading-relaxed mb-0">
                        <strong>L Floor (Lobby Utama), K-Link Tower</strong>
                        <br />
                        Jl. Jend. Gatot Subroto Kav. 59A, RT.1/RW.3, Kuningan
                        Timur, Kec. Setiabudi, Jakarta Selatan, DKI Jakarta
                        12950
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 mb-6">
                    <div className="w-11 h-11 rounded-full bg-[#E8F2ED] text-[#1B4D3E] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-[#1B4D3E] mb-1">
                        Jam Operasional
                      </h4>
                      <p className="text-sm text-[#5F7168] mb-1.5">
                        <strong>Senin – Jumat:</strong> 08.00 – 19.00 WIB
                      </p>
                      <span className="inline-block bg-red-50 text-red-700 text-xs font-bold px-2.5 py-1 rounded-md border border-red-200">
                        Sabtu, Minggu &amp; Hari Libur Nasional: Tutup
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-4 mb-6">
                    <div className="w-11 h-11 rounded-full bg-[#E8F2ED] text-[#1B4D3E] flex items-center justify-center shrink-0">
                      <InstagramIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-[#1B4D3E] mb-1">
                        Instagram &amp; Komunitas
                      </h4>
                      <p className="text-sm text-[#5F7168] mb-2.5">
                        Ikuti promo harian, testimoni, dan update menu di
                        Instagram resmi kami:
                      </p>
                      <a
                        href={PAKDIN_CONFIG.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border-2 border-[#1B4D3E] text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-white rounded-full px-4 py-1.5 text-sm font-bold transition-all"
                      >
                        <InstagramIcon className="w-4 h-4" />
                        <span>@{PAKDIN_CONFIG.instagramHandle}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8E2D8]">
                  <a
                    href={PAKDIN_CONFIG.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#1B4D3E] hover:bg-[#12372C] text-white rounded-full py-3 px-5 font-bold text-sm inline-flex items-center justify-center gap-2 transition-all"
                  >
                    <Map className="w-4 h-4" />
                    <span>Buka Petunjuk Arah Google Maps</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Google Maps Embed */}
            <div className="lg:col-span-7">
              <div className="rounded-[22px] overflow-hidden shadow-md border border-[#E8E2D8] h-full min-h-[380px]">
                <iframe
                  title="Peta Lokasi K-Link Tower Jakarta"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.284724021294!2d106.82914197573142!3d-6.226145360980242!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3fb40e5dc15%3A0xe5fe16dbb5a93946!2sK-LINK%20TOWER!5e0!3m2!1sen!2sid!4v1700000000000!5m2!1sen!2sid"
                  className="w-full h-full min-h-[380px] border-0 block"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          7. CART OFFCANVAS (DRAWER) & ORDER SYSTEM
         ================================================================= */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <div className="w-full max-w-[440px] bg-[#FAF8F5] h-full flex flex-col shadow-2xl">
            {/* Drawer Header */}
            <div className="bg-[#1B4D3E] text-white px-5 py-4 border-b-2 border-[#D99B26] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#D99B26]" />
                <h5 className="font-extrabold text-white text-lg mb-0">
                  Keranjang Pesanan ({totalItems})
                </h5>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Tutup Keranjang"
                className="text-white/80 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-5 overflow-y-auto flex-1 flex flex-col">
              {cart.length === 0 ? (
                <div className="text-center py-12 px-4 my-auto">
                  <ShoppingBag className="w-14 h-14 text-[#5F7168]/60 mx-auto mb-4" />
                  <h5 className="font-extrabold text-[#1B4D3E] text-lg mb-2">
                    Keranjang Masih Kosong
                  </h5>
                  <p className="text-[#5F7168] text-sm mb-6">
                    Yuk pilih Nasi Lemak gurih atau Teh Tarik segar untuk
                    menemani harimu di K-Link Tower!
                  </p>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="bg-[#1B4D3E] hover:bg-[#12372C] text-white rounded-full px-5 py-2.5 text-sm font-bold cursor-pointer transition-all"
                  >
                    Mulai Pesan Menu
                  </button>
                </div>
              ) : (
                <div>
                  {/* Cart Items List */}
                  <div className="flex flex-col gap-3 mb-5">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-[#E8E2D8] rounded-[14px] p-3 flex gap-3 items-center shadow-xs"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-lg object-cover bg-[#FAF8F5] shrink-0 border border-[#E8E2D8]"
                        />
                        <div className="flex-1 min-w-0">
                          <div
                            className="text-sm font-bold text-[#1B4D3E] truncate mb-0.5"
                            title={item.name}
                          >
                            {item.name}
                          </div>
                          <div className="text-xs text-[#5F7168]">
                            {formatRupiah(item.price)}
                          </div>
                          <div className="inline-flex items-center gap-1 bg-[#FAF8F5] border border-[#E8E2D8] rounded-full p-0.5 mt-1.5">
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.id, -1)}
                              aria-label="Kurangi"
                              className="w-6 h-6 rounded-full bg-white hover:bg-[#1B4D3E] text-[#1B4D3E] hover:text-white font-extrabold text-xs flex items-center justify-center transition-colors cursor-pointer"
                            >
                              -
                            </button>
                            <span className="text-xs font-extrabold min-w-[20px] text-center">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQty(item.id, 1)}
                              aria-label="Tambah"
                              className="w-6 h-6 rounded-full bg-white hover:bg-[#1B4D3E] text-[#1B4D3E] hover:text-white font-extrabold text-xs flex items-center justify-center transition-colors cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-sm font-extrabold text-[#1B4D3E] mb-1">
                            {formatRupiah(item.price * item.qty)}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            title="Hapus menu"
                            className="text-[#5F7168] hover:text-red-600 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Promo Voucher Section */}
                  <div className="bg-[#FCF5E8] border border-dashed border-[#D99B26] rounded-[14px] p-3.5 mb-5">
                    <div className="text-xs font-bold text-[#BF8216] uppercase mb-1.5 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      <span>Kode Voucher Promo</span>
                    </div>
                    <div className="flex">
                      <input
                        type="text"
                        value={promoInput}
                        disabled={Boolean(appliedPromo)}
                        onChange={(e) => setPromoInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleApplyPromo(promoInput);
                          }
                        }}
                        placeholder="Contoh: KLINK10"
                        className="flex-1 px-3.5 py-2 text-sm font-semibold uppercase rounded-l-full border border-[#E8E2D8] bg-white disabled:bg-slate-100 focus:outline-none focus:border-[#1B4D3E]"
                      />
                      <button
                        type="button"
                        disabled={Boolean(appliedPromo)}
                        onClick={() => handleApplyPromo(promoInput)}
                        className="bg-[#D99B26] hover:bg-[#BF8216] disabled:opacity-60 text-[#12372C] font-extrabold text-sm px-4 py-2 rounded-r-full transition-colors cursor-pointer"
                      >
                        Terapkan
                      </button>
                    </div>

                    {appliedPromo && (
                      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-2 rounded-lg text-xs font-bold mt-2">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <strong>{appliedPromo.code}</strong> aktif (Diskon
                          10%)
                        </span>
                        <button
                          type="button"
                          onClick={handleRemovePromo}
                          className="text-red-600 hover:underline font-bold cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Form Pemesan Singkat */}
                  <div className="bg-white border border-[#E8E2D8] rounded-[14px] p-4 mb-5">
                    <div className="text-sm font-extrabold text-[#1B4D3E] mb-3 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-[#D99B26]" />
                      <span>Data Pemesan (K-Link Tower)</span>
                    </div>

                    <div className="mb-2.5">
                      <label
                        htmlFor="customerName"
                        className="block text-xs font-bold mb-1"
                      >
                        Nama Lengkap <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="customerName"
                        type="text"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (e.target.value.trim()) setNameError(false);
                        }}
                        placeholder="Contoh: Budi Santoso"
                        className={`w-full px-3 py-1.5 text-sm rounded-lg border focus:outline-none focus:ring-2 ${
                          nameError
                            ? "border-red-500 focus:ring-red-200"
                            : "border-[#E8E2D8] focus:border-[#1B4D3E] focus:ring-[#1B4D3E]/15"
                        }`}
                      />
                      {nameError && (
                        <p className="text-xs text-red-600 mt-1">
                          Nama wajib diisi untuk konfirmasi order.
                        </p>
                      )}
                    </div>

                    <div className="mb-2.5">
                      <label
                        htmlFor="customerUnit"
                        className="block text-xs font-bold mb-1"
                      >
                        Unit / Lantai K-Link Tower{" "}
                        <span className="text-[#5F7168] font-normal">
                          (Opsional)
                        </span>
                      </label>
                      <input
                        id="customerUnit"
                        type="text"
                        value={customerUnit}
                        onChange={(e) => setCustomerUnit(e.target.value)}
                        placeholder="Contoh: Lantai 8 - PT Sinarmas / Dine-in Lobi"
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-[#E8E2D8] focus:outline-none focus:border-[#1B4D3E] focus:ring-2 focus:ring-[#1B4D3E]/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="orderNotes"
                        className="block text-xs font-bold mb-1"
                      >
                        Catatan Pesanan{" "}
                        <span className="text-[#5F7168] font-normal">
                          (Opsional)
                        </span>
                      </label>
                      <textarea
                        id="orderNotes"
                        rows={2}
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                        placeholder="Contoh: Sambal dipisah, es sedikit, ayam paha atas"
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-[#E8E2D8] focus:outline-none focus:border-[#1B4D3E] focus:ring-2 focus:ring-[#1B4D3E]/15"
                      />
                    </div>
                  </div>

                  {/* Cart Summary Calculations */}
                  <div className="bg-white border border-[#E8E2D8] rounded-[14px] p-4 mb-5">
                    <div className="flex justify-between text-sm text-[#5F7168] mb-1.5">
                      <span>Subtotal Menu</span>
                      <span>{formatRupiah(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-sm text-emerald-700 font-bold mb-1.5">
                        <span>Diskon Promo (KLINK10 10%)</span>
                        <span>-{formatRupiah(discount)}</span>
                      </div>
                    )}
                    <div className="border-t border-dashed border-[#E8E2D8] my-2.5" />
                    <div className="flex justify-between text-lg font-extrabold text-[#1B4D3E]">
                      <span>Total Pembayaran</span>
                      <span>{formatRupiah(total)}</span>
                    </div>
                  </div>

                  {/* Main WhatsApp Checkout Button */}
                  <div className="mb-3">
                    <button
                      type="button"
                      onClick={handleSubmitWhatsApp}
                      className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-extrabold text-base py-3 px-5 rounded-full inline-flex items-center justify-center gap-2 shadow-md shadow-[#25D366]/30 transition-all cursor-pointer"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Pesan via WhatsApp</span>
                    </button>
                    <small className="text-[#5F7168] text-center block mt-2 text-xs">
                      Format pesanan akan otomatis disusun rapi dan terkirim ke
                      WhatsApp Pak Din.
                    </small>
                  </div>

                  {/* Alternative Online Ordering */}
                  <div className="text-center mt-4 pt-3.5 border-t border-[#E8E2D8]">
                    <div className="text-xs text-[#5F7168] font-semibold mb-2">
                      Atau order lewat aplikasi pesan antar favorit:
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={PAKDIN_CONFIG.gofoodUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#FFF2F3] hover:bg-[#EE2737] text-[#EE2737] hover:text-white border border-[#EE2737]/30 text-xs font-bold rounded-full py-2 px-2 inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Order via GoFood</span>
                      </a>
                      <a
                        href={PAKDIN_CONFIG.grabfoodUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#F0FFF4] hover:bg-[#00B14F] text-[#00B14F] hover:text-white border border-[#00B14F]/30 text-xs font-bold rounded-full py-2 px-2 inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Bike className="w-3.5 h-3.5" />
                        <span>Order via GrabFood</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          8. FOOTER
         ================================================================= */}
      <footer className="bg-[#12372C] text-[#FAF8F5] pt-14 pb-6 border-t-[3px] border-[#D99B26] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
            {/* Brand Info */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5 mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/img/logo.svg"
                  alt="Nasi Lemak Pak Din Logo"
                  className="w-10 h-10 rounded-full"
                />
                <span className="text-[1.35rem] font-extrabold text-[#FAF8F5]">
                  Nasi Lemak Pak Din
                </span>
              </div>
              <p className="text-sm text-[#FAF8F5]/75 max-w-[360px] leading-relaxed">
                &ldquo;Nasi Lemak Number 1 Jakarta&rdquo; — Menyajikan nasi
                lemak pandan santan otentik, sambal bilis gurih mantap, dan
                minuman kopitiam khas Melayu di Lobi K-Link Tower.
              </p>
              <div className="flex gap-2.5 mt-4">
                <a
                  href={PAKDIN_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#D99B26] text-[#FAF8F5] hover:text-[#12372C] flex items-center justify-center transition-all"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href={`https://wa.me/${PAKDIN_CONFIG.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#D99B26] text-[#FAF8F5] hover:text-[#12372C] flex items-center justify-center transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href={PAKDIN_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Google Maps"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#D99B26] text-[#FAF8F5] hover:text-[#12372C] flex items-center justify-center transition-all"
                >
                  <MapPin className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="lg:col-span-2">
              <h5 className="text-sm font-extrabold text-[#D99B26] tracking-wider uppercase mb-4">
                Navigasi
              </h5>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: "Beranda", href: "#home" },
                  { label: "Menu Pilihan", href: "#menu" },
                  { label: "Tentang Kami", href: "#tentang" },
                  { label: "Lokasi & Jam", href: "#lokasi" },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-[#FAF8F5]/85 hover:text-[#D99B26] inline-flex items-center gap-1 transition-all hover:translate-x-1"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#D99B26]" />
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    href="/admin"
                    className="text-[#FAF8F5]/70 hover:text-[#D99B26] inline-flex items-center gap-1 transition-all hover:translate-x-1"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D99B26]" />
                    <span>Admin CMS</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Menu Quicklist */}
            <div className="lg:col-span-3">
              <h5 className="text-sm font-extrabold text-[#D99B26] tracking-wider uppercase mb-4">
                Menu Populer
              </h5>
              <ul className="space-y-2.5 text-sm">
                {[
                  "Nasi Lemak Chicken + Egg",
                  "Nasi Lemak + Egg",
                  "Teh Tarik Melayu",
                  "Kopi O Kopitiam",
                  "Iced Sweet Tea",
                ].map((menuName) => (
                  <li key={menuName}>
                    <a
                      href="#menu"
                      className="text-[#FAF8F5]/85 hover:text-[#D99B26] inline-flex items-center gap-1 transition-all hover:translate-x-1"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-[#D99B26]" />
                      <span>{menuName}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Jam & Operasional */}
            <div className="lg:col-span-3">
              <h5 className="text-sm font-extrabold text-[#D99B26] tracking-wider uppercase mb-4">
                Jam Operasional
              </h5>
              <p className="text-sm text-[#FAF8F5]/70 mb-2">
                <strong className="text-white">Senin – Jumat:</strong>
                <br />
                08.00 – 19.00 WIB
              </p>
              <p className="text-sm text-[#FAF8F5]/70 mb-4">
                <strong className="text-white">
                  Sabtu, Minggu &amp; Libur:
                </strong>
                <br />
                Tutup
              </p>
              <div className="p-3 bg-white/10 rounded-lg">
                <small className="text-[#D99B26] font-bold flex items-center gap-1.5 text-xs">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Dijamin Higienis &amp; Halal</span>
                </small>
                <small className="text-[#FAF8F5]/65 block mt-0.5 text-[0.72rem]">
                  Dikelola Tansri, Nizam, Safwan, Amir &amp; Haziq
                </small>
              </div>
            </div>
          </div>

          <div className="border-t border-white/15 mt-10 pt-5 text-center text-xs text-[#FAF8F5]/65">
            &copy; {currentYear} <strong>Nasi Lemak Pak Din</strong>. All Rights
            Reserved. • L Floor (Lobby) K-Link Tower, Jl. Gatot Subroto,
            Jakarta Selatan.
          </div>
        </div>
      </footer>

      {/* =================================================================
          9. FLOATING ACTION BUTTONS (MOBILE-FIRST)
         ================================================================= */}
      <div className="fixed bottom-6 right-5 flex flex-col gap-3 z-30">
        <a
          href={`https://wa.me/${PAKDIN_CONFIG.whatsappNumber}?text=Halo%20Pak%20Din,%20saya%20mau%20tanya%20menu%20dan%20pesan`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat WhatsApp Pak Din"
          title="Hubungi WhatsApp Pak Din"
          className="w-13 h-13 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        >
          <MessageCircle className="w-6 h-6" />
        </a>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label="Lihat Keranjang Pesanan"
          title="Lihat Keranjang"
          className="lg:hidden relative w-13 h-13 rounded-full bg-[#1B4D3E] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer"
        >
          <ShoppingBag className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 bg-[#D99B26] text-[#12372C] text-xs font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
            {totalItems}
          </span>
        </button>
      </div>

      {/* =================================================================
          10. TOAST NOTIFICATION CONTAINER
         ================================================================= */}
      <div
        className="fixed top-20 right-5 z-50 flex flex-col gap-2 max-w-sm"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="alert"
            className="bg-[#12372C] text-[#FAF8F5] border-l-4 border-[#D99B26] rounded-lg shadow-xl px-4 py-3 flex items-center gap-3 text-sm"
          >
            {t.type === "success" && (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            {t.type === "warning" && (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            )}
            {t.type === "danger" && (
              <XCircle className="w-5 h-5 text-red-400 shrink-0" />
            )}
            {t.type === "info" && (
              <Info className="w-5 h-5 text-sky-400 shrink-0" />
            )}
            <span className="flex-1">{t.message}</span>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== t.id))
              }
              aria-label="Close"
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
