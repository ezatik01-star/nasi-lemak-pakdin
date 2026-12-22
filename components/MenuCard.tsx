import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { formatPrice, type MenuItem } from "@/lib/menu";

interface MenuCardProps {
  item: MenuItem;
}

export default function MenuCard({ item }: MenuCardProps) {
  const excerpt =
    item.description.length > 115
      ? item.description.substring(0, 115).trim() + "..."
      : item.description;

  return (
    <article className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-amber-300 shadow-sm hover:shadow-xl hover:shadow-amber-100/60 transition-all duration-300">
      <Link
        href={`/menu/${item.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt={item.name}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out ${
            !item.is_available ? "grayscale opacity-75" : ""
          }`}
          loading="lazy"
        />

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-slate-800 shadow-sm backdrop-blur-xs">
            {item.category}
          </span>
          {item.is_featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500 text-white shadow-sm">
              <Star className="w-3 h-3 fill-white" />
              Chef&apos;s Pick
            </span>
          )}
        </div>

        {!item.is_available && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-red-600 text-white shadow-sm">
            Sold Out
          </div>
        )}
      </Link>

      <div className="flex-1 p-5 flex flex-col">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors line-clamp-2 leading-snug">
            <Link href={`/menu/${item.slug}`}>{item.name}</Link>
          </h3>
          <span className="shrink-0 text-base font-extrabold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/80">
            {formatPrice(item.price)}
          </span>
        </div>

        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-5 flex-1">
          {excerpt}
        </p>

        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
          <Link
            href={`/menu/${item.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800 group/link"
          >
            <span>View Details</span>
            <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
          </Link>

          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              item.is_available
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {item.is_available ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>
    </article>
  );
}
