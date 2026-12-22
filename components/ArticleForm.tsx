"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  Calendar,
  Type,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit3,
  Sparkles,
} from "lucide-react";
import {
  createNewArticle,
  updateExistingArticle,
  type ActionResponse,
} from "@/actions/article";
import type { Article } from "@/lib/db";

interface ArticleFormProps {
  initialData?: Article | null;
  isEdit?: boolean;
}

const PRESET_IMAGES = [
  {
    label: "Teknologi",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Koding & AI",
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Bisnis & Kantor",
    url: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Kreatif & Desain",
    url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function ArticleForm({ initialData, isEdit = false }: ArticleFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Form states
  const [title, setTitle] = useState(initialData?.title || "");
  const [publishedAt, setPublishedAt] = useState(
    initialData?.published_at || ""
  );
  const [featuredImage, setFeaturedImage] = useState(initialData?.featured_image || "");
  const [content, setContent] = useState(initialData?.content || "");

  useEffect(() => {
    if (!initialData?.published_at && !publishedAt) {
      setPublishedAt(new Date().toISOString().split("T")[0]);
    }
  }, [initialData?.published_at]);

  // UI tabs & feedback
  const [imageTab, setImageTab] = useState<"url" | "upload">("url");
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle local file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengunggah gambar");
      }

      setFeaturedImage(data.url);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Upload gagal");
    } finally {
      setIsUploading(false);
    }
  };

  // Insert markdown helpers to content
  const insertFormatting = (prefix: string, suffix: string = "") => {
    setContent((prev) => {
      return prev + (prev.endsWith("\n") || prev === "" ? "" : "\n\n") + `${prefix}teks di sini${suffix}`;
    });
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("published_at", publishedAt);
    formData.append("featured_image", featuredImage);
    formData.append("content", content);

    startTransition(async () => {
      let result: ActionResponse;
      if (isEdit && initialData) {
        result = await updateExistingArticle(initialData.id, null, formData);
      } else {
        result = await createNewArticle(null, formData);
      }

      if (result.success) {
        setStatusMessage({
          type: "success",
          text: result.message || "Berhasil disimpan!",
        });
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 1000);
      } else {
        setStatusMessage({
          type: "error",
          text: result.error || "Gagal menyimpan artikel.",
        });
      }
    });
  };

  // Word and character count
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Status banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 ${
            statusMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="text-sm font-medium">{statusMessage.text}</span>
        </div>
      )}

      {/* Main Grid: Form Inputs and Image Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Title, Date, Content (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Judul Artikel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
            <label
              htmlFor="title"
              className="flex items-center gap-2 text-sm font-semibold text-slate-800"
            >
              <Type className="w-4 h-4 text-blue-600" />
              <span>Judul Artikel</span>
              <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masukkan judul artikel yang menarik..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 font-medium transition-all"
            />
          </div>

          {/* Isi Artikel with Write / Preview Tabs */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Isi Artikel</span>
                <span className="text-red-500">*</span>
              </label>

              {/* Tab Tulis / Pratinjau */}
              <div className="inline-flex p-1 rounded-xl bg-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab("write")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === "write"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Tulis</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === "preview"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Pratinjau</span>
                </button>
              </div>
            </div>

            {/* Formatting Toolbar */}
            {activeTab === "write" && (
              <div className="flex flex-wrap items-center gap-1.5 pb-2 text-xs">
                <button
                  type="button"
                  onClick={() => insertFormatting("## ", "")}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("### ", "")}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  H3
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("**", "**")}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("*", "*")}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 italic"
                >
                  I
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("> ", "")}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono"
                >
                  Kutipan
                </button>
                <button
                  type="button"
                  onClick={() => insertFormatting("- ", "")}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  &bull; List
                </button>
              </div>
            )}

            {/* Input or Live Preview */}
            {activeTab === "write" ? (
              <textarea
                id="content"
                name="content"
                required
                rows={14}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tuliskan isi artikel Anda di sini... Anda bisa menggunakan teks biasa atau format markdown sederhana seperti subjudul (##), daftar (-), atau tulisan tebal (**tebal**)."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 placeholder:text-slate-400 font-normal leading-relaxed transition-all resize-y"
              />
            ) : (
              <div className="min-h-[350px] p-5 rounded-xl border border-slate-100 bg-slate-50/50 prose prose-slate max-w-none">
                {content.trim() ? (
                  content.split("\n\n").map((paragraph, index) => {
                    if (paragraph.startsWith("## ")) {
                      return (
                        <h2 key={index} className="text-xl font-bold text-slate-900 mt-4 mb-2">
                          {paragraph.replace("## ", "")}
                        </h2>
                      );
                    }
                    if (paragraph.startsWith("### ")) {
                      return (
                        <h3 key={index} className="text-lg font-semibold text-slate-800 mt-3 mb-1">
                          {paragraph.replace("### ", "")}
                        </h3>
                      );
                    }
                    if (paragraph.startsWith("> ")) {
                      return (
                        <blockquote
                          key={index}
                          className="border-l-4 border-blue-500 pl-4 py-1 italic text-slate-700 my-2"
                        >
                          {paragraph.replace("> ", "")}
                        </blockquote>
                      );
                    }
                    return (
                      <p key={index} className="text-slate-700 leading-relaxed my-2 whitespace-pre-line">
                        {paragraph}
                      </p>
                    );
                  })
                ) : (
                  <p className="text-slate-400 italic">Belum ada konten untuk dipratinjau.</p>
                )}
              </div>
            )}

            {/* Footer word & char count */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span>{wordCount} Kata</span>
              <span>{charCount} Karakter</span>
            </div>
          </div>
        </div>

        {/* Right Column: Tanggal Terbit, Featured Image & Preview (1 col) */}
        <div className="space-y-6">
          {/* Tanggal Terbit */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <label
              htmlFor="published_at"
              className="flex items-center gap-2 text-sm font-semibold text-slate-800"
            >
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Tanggal Terbit</span>
              <span className="text-red-500">*</span>
            </label>
            <input
              id="published_at"
              name="published_at"
              type="date"
              required
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 transition-all text-sm font-medium"
            />
            <p className="text-xs text-slate-500">
              Tanggal artikel ditampilkan ke publik.
            </p>
          </div>

          {/* Featured Image */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <ImageIcon className="w-4 h-4 text-blue-600" />
              <span>Featured Image (Gambar Utama)</span>
              <span className="text-red-500">*</span>
            </label>

            {/* Mode Toggle: URL vs Upload */}
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setImageTab("url")}
                className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  imageTab === "url"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Link URL</span>
              </button>
              <button
                type="button"
                onClick={() => setImageTab("upload")}
                className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  imageTab === "upload"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
            </div>

            {/* URL Input */}
            {imageTab === "url" && (
              <div className="space-y-2">
                <input
                  type="url"
                  placeholder="https://example.com/gambar.jpg"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 text-sm transition-all"
                />

                {/* Preset suggestions */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Contoh Gambar Siap Pakai:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_IMAGES.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setFeaturedImage(preset.url)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* File Upload Box */}
            {imageTab === "upload" && (
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-5 flex flex-col items-center justify-center gap-2 bg-slate-50/50 hover:bg-blue-50/30 transition-all text-center"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                      <span className="text-xs font-medium text-slate-600">
                        Mengunggah gambar...
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-slate-400" />
                      <span className="text-xs font-semibold text-slate-700">
                        Klik untuk memilih gambar
                      </span>
                      <span className="text-[11px] text-slate-500">
                        PNG, JPG, WebP, GIF (Maks 10MB)
                      </span>
                    </>
                  )}
                </button>

                {uploadError && (
                  <p className="text-xs text-red-600 font-medium">
                    {uploadError}
                  </p>
                )}
              </div>
            )}

            {/* Live Image Preview */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-medium text-slate-500">
                Pratinjau Featured Image:
              </span>
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                {featuredImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={featuredImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={() => {
                      // Fallback if image URL is invalid
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1 p-4 text-center">
                    <ImageIcon className="w-8 h-8 opacity-40" />
                    <span className="text-xs">Belum ada gambar terpilih</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions (Submit / Cancel) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <button
              type="submit"
              disabled={isPending || isUploading}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm shadow-md shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan Artikel...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEdit ? "Simpan Perubahan" : "Terbitkan Artikel"}</span>
                </>
              )}
            </button>

            <Link
              href="/admin"
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-sm flex items-center justify-center transition-colors"
            >
              Batal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
