import Link from "next/link";
import { Suspense } from "react";
import {
  getAllMenuItems,
  MENU_CATEGORIES,
  type MenuItem,
} from "@/lib/menu";
import MenuCard from "@/components/MenuCard";
import SearchInput from "@/components/SearchInput";
import { UtensilsCrossed, Sparkles, Lock, PlusCircle } from "lucide-react";

interface HomePageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q, category } = await searchParams;
  let allItems: MenuItem[] = [];
  let dbError: string | null = null;

  try {
    allItems = await getAllMenuItems();
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Failed to load menu from Supabase";
  }

  const activeCategory = category?.trim() || "All";

  const filteredItems = allItems.filter((item) => {
    const matchesCategory =
      activeCategory === "All" ||
      item.category.toLowerCase() === activeCategory.toLowerCase();
    const query = q?.trim().toLowerCase() || "";
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  const categories = ["All", ...MENU_CATEGORIES];

  return (
    <div className="flex-1 w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50 via-orange-50/40 to-white border-b border-amber-200/60 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 border border-amber-200 text-amber-800 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Nasi Lemak Pak Din &bull; Live Supabase Menu</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Authentic Malaysian Flavors,{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-600 via-orange-600 to-red-600">
              Freshly Prepared Daily
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Explore our signature Nasi Lemak, traditional rendang, crispy sides,
            and pulled Teh Tarik — updated live from our Restaurant Menu CMS.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#menu-list"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm shadow-md shadow-amber-500/20 active:scale-95 transition-all"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Explore Menu ({allItems.length})</span>
            </a>

            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold text-sm shadow-xs transition-all"
            >
              <Lock className="w-4 h-4 text-slate-500" />
              <span>Admin Panel</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section
        id="menu-list"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8"
      >
        {/* Header & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {q ? `Search Results: "${q}"` : "Our Restaurant Menu"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Showing {filteredItems.length} of {allItems.length} menu items
            </p>
          </div>

          <Suspense
            fallback={
              <div className="w-full max-w-md h-10 bg-slate-100 rounded-xl animate-pulse" />
            }
          >
            <SearchInput />
          </Suspense>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const params = new URLSearchParams();
            if (cat !== "All") params.set("category", cat);
            if (q) params.set("q", q);
            const href = params.toString() ? `/?${params.toString()}` : "/";
            const isActive =
              activeCategory.toLowerCase() === cat.toLowerCase();

            return (
              <Link
                key={cat}
                href={href}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-amber-600 text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:border-amber-300 hover:bg-amber-50"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>

        {/* Menu Grid */}
        {dbError ? (
          <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
            <h3 className="text-base font-bold">Unable to load menu</h3>
            <p className="text-sm">{dbError}</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
              <UtensilsCrossed className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">
              {q || activeCategory !== "All"
                ? "No matching menu items"
                : "No menu items yet"}
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {q || activeCategory !== "All"
                ? "Try clearing your search or choosing another category."
                : "Sign in to the Admin Panel to publish your restaurant's first dish."}
            </p>
            {q || activeCategory !== "All" ? (
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-amber-700 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors"
              >
                Reset Filters
              </Link>
            ) : (
              <Link
                href="/admin/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm shadow-sm transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add First Dish</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredItems.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
