"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  Utensils,
  DollarSign,
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Tag,
  Star,
} from "lucide-react";
import {
  createMenuItemAction,
  updateMenuItemAction,
  type MenuActionResponse,
} from "@/actions/menu";
import { MENU_CATEGORIES, type MenuItem } from "@/lib/menu";

interface MenuFormProps {
  initialData?: MenuItem | null;
  isEdit?: boolean;
}

const PRESET_DISH_IMAGES = [
  {
    label: "Crispy Chicken",
    url: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Spicy Seafood",
    url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Rice Dish",
    url: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Teh Tarik",
    url: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function MenuForm({ initialData, isEdit = false }: MenuFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(initialData?.name || "");
  const [category, setCategory] = useState(initialData?.category || MENU_CATEGORIES[0]);
  const [price, setPrice] = useState(
    initialData ? initialData.price.toFixed(2) : ""
  );
  const [sortOrder, setSortOrder] = useState(
    initialData ? String(initialData.sort_order) : "0"
  );
  const [description, setDescription] = useState(initialData?.description || "");
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || "");
  const [isAvailable, setIsAvailable] = useState(
    initialData ? initialData.is_available : true
  );
  const [isFeatured, setIsFeatured] = useState(
    initialData ? initialData.is_featured : false
  );

  const [imageTab, setImageTab] = useState<"url" | "upload">("url");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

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
        throw new Error(data.error || "Failed to upload image");
      }

      setImageUrl(data.url);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("category", category);
    formData.append("price", price);
    formData.append("sort_order", sortOrder);
    formData.append("description", description);
    formData.append("image_url", imageUrl);
    formData.append("is_available", String(isAvailable));
    formData.append("is_featured", String(isFeatured));

    startTransition(async () => {
      let result: MenuActionResponse;
      if (isEdit && initialData) {
        result = await updateMenuItemAction(initialData.id, null, formData);
      } else {
        result = await createMenuItemAction(null, formData);
      }

      if (result.success) {
        setStatusMessage({
          type: "success",
          text: result.message || "Saved!",
        });
        setTimeout(() => {
          router.push("/admin");
          router.refresh();
        }, 700);
      } else {
        setStatusMessage({
          type: "error",
          text: result.error || "Failed to save menu item.",
        });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
            <label
              htmlFor="name"
              className="flex items-center gap-2 text-sm font-semibold text-slate-800"
            >
              <Utensils className="w-4 h-4 text-amber-600" />
              <span>Dish / Drink Name</span>
              <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nasi Lemak Ayam Goreng Berempah"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-900 placeholder:text-slate-400 font-medium transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
              <label
                htmlFor="category"
                className="flex items-center gap-2 text-sm font-semibold text-slate-800"
              >
                <Tag className="w-4 h-4 text-amber-600" />
                <span>Category</span>
                <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-sm text-slate-900 font-medium"
              >
                {MENU_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
              <label
                htmlFor="price"
                className="flex items-center gap-2 text-sm font-semibold text-slate-800"
              >
                <DollarSign className="w-4 h-4 text-amber-600" />
                <span>Price (RM)</span>
                <span className="text-red-500">*</span>
              </label>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="12.90"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-sm text-slate-900 font-semibold"
              />
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
              <label
                htmlFor="sort_order"
                className="flex items-center gap-2 text-sm font-semibold text-slate-800"
              >
                <span>Display Order</span>
              </label>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <label
              htmlFor="description"
              className="flex items-center gap-2 text-sm font-semibold text-slate-800"
            >
              <FileText className="w-4 h-4 text-amber-600" />
              <span>Description &amp; Ingredients</span>
              <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={7}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the dish, spice level, side condiments, or portion size..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-900 placeholder:text-slate-400 leading-relaxed transition-all resize-y"
            />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Status Toggles */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Menu Visibility &amp; Status
            </h3>

            <label className="flex items-center justify-between gap-3 cursor-pointer p-3 rounded-xl border border-slate-200 hover:bg-slate-50">
              <div>
                <span className="block text-sm font-semibold text-slate-900">
                  Available to Order
                </span>
                <span className="block text-xs text-slate-500">
                  Uncheck to mark as Sold Out
                </span>
              </div>
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer p-3 rounded-xl border border-slate-200 hover:bg-slate-50">
              <div className="flex items-start gap-2">
                <Star className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-sm font-semibold text-slate-900">
                    Chef&apos;s Pick (Featured)
                  </span>
                  <span className="block text-xs text-slate-500">
                    Highlight this dish on the menu
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded"
              />
            </label>
          </div>

          {/* Dish Image */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <ImageIcon className="w-4 h-4 text-amber-600" />
              <span>Dish Photo</span>
              <span className="text-red-500">*</span>
            </label>

            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setImageTab("url")}
                className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  imageTab === "url"
                    ? "bg-white text-amber-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                <span>Image URL</span>
              </button>
              <button
                type="button"
                onClick={() => setImageTab("upload")}
                className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  imageTab === "upload"
                    ? "bg-white text-amber-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
            </div>

            {imageTab === "url" && (
              <div className="space-y-2">
                <input
                  type="url"
                  placeholder="https://example.com/dish.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-slate-900 text-sm transition-all"
                />

                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Sample Dish Photos:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_DISH_IMAGES.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-50 hover:text-amber-700 text-slate-700 transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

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
                  className="w-full border-2 border-dashed border-slate-300 hover:border-amber-500 rounded-xl p-5 flex flex-col items-center justify-center gap-2 bg-slate-50/50 hover:bg-amber-50/30 transition-all text-center"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
                      <span className="text-xs font-medium text-slate-600">
                        Uploading image...
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-slate-400" />
                      <span className="text-xs font-semibold text-slate-700">
                        Click to choose dish photo
                      </span>
                      <span className="text-[11px] text-slate-500">
                        PNG, JPG, WebP, GIF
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

            <div className="space-y-2 pt-2">
              <span className="text-xs font-medium text-slate-500">
                Image Preview:
              </span>
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1 p-4 text-center">
                    <ImageIcon className="w-8 h-8 opacity-40" />
                    <span className="text-xs">No image selected</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <button
              type="submit"
              disabled={isPending || isUploading}
              className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-[0.99] text-white font-semibold text-sm shadow-md shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isEdit ? "Save Changes" : "Publish Dish"}</span>
                </>
              )}
            </button>

            <Link
              href="/admin"
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-sm flex items-center justify-center transition-colors"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
