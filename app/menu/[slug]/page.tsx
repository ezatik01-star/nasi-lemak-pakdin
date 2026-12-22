import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Star, Tag, CheckCircle2, XCircle, Edit } from "lucide-react";
import { formatPrice, getMenuItemBySlug } from "@/lib/menu";
import { getAdminSession } from "@/lib/auth";

interface MenuDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: MenuDetailPageProps) {
  const { slug } = await params;
  const item = await getMenuItemBySlug(slug);

  if (!item) {
    return { title: "Dish Not Found" };
  }

  return {
    title: `${item.name} - Nasi Lemak Pak Din`,
    description: item.description.substring(0, 160),
  };
}

export default async function MenuDetailPage({ params }: MenuDetailPageProps) {
  const { slug } = await params;
  const [item, session] = await Promise.all([
    getMenuItemBySlug(slug),
    getAdminSession(),
  ]);

  if (!item) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full flex-1">
      <div className="flex items-center justify-between pb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-amber-700 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Full Menu</span>
        </Link>

        {session && (
          <Link
            href={`/admin/edit/${item.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-amber-700 bg-slate-100 hover:bg-amber-50 transition-colors"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Dish</span>
          </Link>
        )}
      </div>

      <div className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-lg">
        <div className="relative aspect-[16/9] w-full bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image_url}
            alt={item.name}
            className={`w-full h-full object-cover ${
              !item.is_available ? "grayscale opacity-80" : ""
            }`}
          />
          {!item.is_available && (
            <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-red-600 text-white shadow">
              Sold Out
            </div>
          )}
        </div>

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              <Tag className="w-3.5 h-3.5" />
              {item.category}
            </span>

            {item.is_featured && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500 text-white">
                <Star className="w-3.5 h-3.5 fill-white" />
                Chef&apos;s Pick
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                item.is_available
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {item.is_available ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Available Today
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5" />
                  Currently Sold Out
                </>
              )}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {item.name}
            </h1>
            <span className="shrink-0 text-2xl sm:text-3xl font-extrabold text-amber-700 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200">
              {formatPrice(item.price)}
            </span>
          </div>

          <p className="text-base sm:text-lg text-slate-700 leading-relaxed whitespace-pre-line">
            {item.description}
          </p>
        </div>
      </div>
    </div>
  );
}
