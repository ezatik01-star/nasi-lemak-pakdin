import Link from "next/link";
import { Calendar, ArrowRight } from "lucide-react";
import type { Article } from "@/lib/db";

interface ArticleCardProps {
  article: Article;
}

export default function ArticleCard({ article }: ArticleCardProps) {
  // Format date in Indonesian locale if valid
  let formattedDate = article.published_at;
  try {
    const d = new Date(article.published_at);
    if (!isNaN(d.getTime())) {
      formattedDate = new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(d);
    }
  } catch {
    // fallback to original string
  }

  // Generate excerpt
  const excerpt =
    article.content.length > 130
      ? article.content.substring(0, 130).trim() + "..."
      : article.content;

  return (
    <article className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300">
      <Link
        href={`/articles/${article.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.featured_image || "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80"}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </Link>

      <div className="flex-1 p-6 flex flex-col">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-3">
          <Calendar className="w-3.5 h-3.5 text-blue-600" />
          <time dateTime={article.published_at}>{formattedDate}</time>
        </div>

        <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug mb-3">
          <Link href={`/articles/${article.slug}`}>{article.title}</Link>
        </h3>

        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-5 flex-1">
          {excerpt}
        </p>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <Link
            href={`/articles/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 group/link"
          >
            <span>Baca Selengkapnya</span>
            <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
          </Link>

          <Link
            href={`/admin/edit/${article.id}`}
            className="text-xs text-slate-400 hover:text-slate-600 font-medium px-2 py-1 rounded hover:bg-slate-100 transition-colors"
          >
            Edit
          </Link>
        </div>
      </div>
    </article>
  );
}
