import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import ArticleForm from "@/components/ArticleForm";

export const metadata = {
  title: "Tambah Artikel Baru - Admin CMS",
};

export default function NewArticlePage() {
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
            Tambah Artikel Baru
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
            <Sparkles className="w-3 h-3" /> Baru
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Lengkapi formulir di bawah ini untuk menerbitkan artikel ke database Supabase.
        </p>
      </div>

      {/* Form */}
      <ArticleForm />
    </div>
  );
}
