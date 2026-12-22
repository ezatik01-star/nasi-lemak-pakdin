import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Edit } from "lucide-react";
import { getArticleById } from "@/lib/db";
import ArticleForm from "@/components/ArticleForm";

interface EditArticlePageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: EditArticlePageProps) {
  const { id } = await params;
  const article = await getArticleById(Number(id));
  return {
    title: article ? `Edit: ${article.title} - Admin CMS` : "Artikel Tidak Ditemukan",
  };
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const { id } = await params;
  const article = await getArticleById(Number(id));

  if (!article) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Back button & Title */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 mb-3 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Kembali ke Dashboard</span>
        </Link>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Edit Artikel
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
            <Edit className="w-3 h-3" /> Mode Edit
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Perbarui judul, tanggal terbit, featured image, atau isi artikel.
        </p>
      </div>

      {/* Form with pre-populated data */}
      <ArticleForm initialData={article} isEdit={true} />
    </div>
  );
}
