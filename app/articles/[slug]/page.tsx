import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit,
  Share2,
  BookOpen,
  Check,
} from "lucide-react";
import { getArticleBySlug, getAllArticles } from "@/lib/db";

interface ArticleDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ArticleDetailPageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return { title: "Artikel Tidak Ditemukan" };
  }

  return {
    title: `${article.title} - WartaCMS`,
    description: article.content.substring(0, 160),
    openGraph: {
      title: article.title,
      description: article.content.substring(0, 160),
      images: [article.featured_image],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  // Calculate reading time
  const words = article.content.trim().split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(words / 180));

  // Format date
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
    // fallback
  }

  // Format paragraphs
  const paragraphs = article.content.split("\n\n").filter(Boolean);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full flex-1">
      {/* Navigation bar */}
      <div className="flex items-center justify-between pb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href={`/admin/edit/${article.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-amber-600 bg-slate-100 hover:bg-amber-50 transition-colors"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Artikel</span>
          </Link>
        </div>
      </div>

      <article className="space-y-8">
        {/* Article Meta */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs">
              <Calendar className="w-3.5 h-3.5" />
              {formattedDate}
            </span>
            <span>&bull;</span>
            <span className="inline-flex items-center gap-1 text-xs">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {readingTime} menit membaca
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {article.title}
          </h1>
        </div>

        {/* Featured Image Banner */}
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden bg-slate-100 shadow-xl border border-slate-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.featured_image}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Article Body Content */}
        <div className="prose prose-lg prose-slate max-w-none pt-4 space-y-5 text-slate-800 text-lg leading-relaxed">
          {paragraphs.map((para, idx) => {
            if (para.startsWith("## ")) {
              return (
                <h2
                  key={idx}
                  className="text-2xl sm:text-3xl font-extrabold text-slate-900 pt-6 pb-2 border-b border-slate-100"
                >
                  {para.replace("## ", "")}
                </h2>
              );
            }
            if (para.startsWith("### ")) {
              return (
                <h3
                  key={idx}
                  className="text-xl sm:text-2xl font-bold text-slate-800 pt-4 pb-1"
                >
                  {para.replace("### ", "")}
                </h3>
              );
            }
            if (para.startsWith("> ")) {
              return (
                <blockquote
                  key={idx}
                  className="border-l-4 border-blue-600 pl-5 py-2 italic text-slate-700 bg-slate-50/70 rounded-r-xl my-4 text-base"
                >
                  {para.replace("> ", "")}
                </blockquote>
              );
            }
            if (para.startsWith("- ")) {
              const items = para.split("\n");
              return (
                <ul key={idx} className="list-disc pl-6 space-y-2 text-slate-700">
                  {items.map((item, itemIdx) => (
                    <li key={itemIdx}>{item.replace(/^-\s*/, "")}</li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={idx} className="text-slate-700 leading-relaxed whitespace-pre-line">
                {para}
              </p>
            );
          })}
        </div>

        {/* Bottom Bar: Back & CMS Info */}
        <div className="pt-10 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Lihat Artikel Lainnya</span>
          </Link>

          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span>Diterbitkan melalui</span>
            <span className="font-semibold text-blue-600">WartaCMS Supabase</span>
          </div>
        </div>
      </article>
    </div>
  );
}
