import Link from "next/link";
import { getAllArticles } from "@/lib/db";
import DeleteArticleButton from "@/components/DeleteArticleButton";
import {
  PenSquare,
  FileText,
  Calendar,
  ExternalLink,
  Edit,
  Database,
  Search,
  Sparkles,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let articles: Awaited<ReturnType<typeof getAllArticles>> = [];
  let dbError: string | null = null;
  try {
    articles = await getAllArticles();
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Gagal terhubung ke Supabase";
  }

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Dashboard Manajemen Artikel
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola seluruh artikel, tanggal terbit, dan featured image database Supabase Anda.
          </p>
        </div>

        <Link
          href="/admin/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <PenSquare className="w-4 h-4" />
          <span>Tambah Artikel Baru</span>
        </Link>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Artikel
            </span>
            <p className="text-2xl font-bold text-slate-900">{articles.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Database
            </span>
            <p className="text-sm font-bold text-emerald-700">Supabase Postgres</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Terbit Terbaru
            </span>
            <p className="text-sm font-bold text-slate-900">
              {articles[0]?.published_at || "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Daftar Artikel ({articles.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Diurutkan berdasarkan tanggal terbaru
          </span>
        </div>

        {dbError ? (
          <div className="p-6 m-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
            <h3 className="text-sm font-bold">Database Supabase belum siap</h3>
            <p className="text-xs">{dbError}</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              Belum ada artikel
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Mulai publikasikan tulisan pertama Anda dengan mengklik tombol Tambah Artikel Baru.
            </p>
            <Link
              href="/admin/new"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 rounded-xl transition-colors"
            >
              <PenSquare className="w-4 h-4" />
              <span>Tulis Sekarang</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-20">Gambar</th>
                  <th className="py-3.5 px-4">Judul Artikel</th>
                  <th className="py-3.5 px-4 w-36">Tgl Terbit</th>
                  <th className="py-3.5 px-4 w-32 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {articles.map((article) => (
                  <tr
                    key={article.id}
                    className="hover:bg-slate-50/60 transition-colors group"
                  >
                    {/* Featured Image Thumbnail */}
                    <td className="py-3.5 px-4">
                      <div className="w-16 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 relative shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={article.featured_image}
                          alt={article.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>

                    {/* Judul & Slug */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {article.title}
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5 line-clamp-1">
                        /{article.slug}
                      </div>
                    </td>

                    {/* Tanggal Terbit */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        {article.published_at}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 justify-end">
                        <Link
                          href={`/articles/${article.slug}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Lihat Artikel Publik"
                          target="_blank"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/admin/edit/${article.id}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          title="Edit Artikel"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <DeleteArticleButton
                          id={article.id}
                          title={article.title}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
