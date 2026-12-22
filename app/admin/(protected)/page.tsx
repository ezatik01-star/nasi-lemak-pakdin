import Link from "next/link";
import { formatPrice, getAllMenuItems, type MenuItem } from "@/lib/menu";
import DeleteMenuButton from "@/components/DeleteMenuButton";
import AvailabilityToggleButton from "@/components/AvailabilityToggleButton";
import {
  PlusCircle,
  UtensilsCrossed,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Edit,
  Star,
  Tag,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminMenuDashboardPage() {
  let items: MenuItem[] = [];
  let dbError: string | null = null;

  try {
    items = await getAllMenuItems();
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Failed to connect to Supabase";
  }

  const availableCount = items.filter((item) => item.is_available).length;
  const soldOutCount = items.length - availableCount;
  const categoryCount = new Set(items.map((item) => item.category)).size;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Restaurant Menu Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Add, edit, price, and toggle availability for Nasi Lemak Pak Din menu items.
          </p>
        </div>

        <Link
          href="/admin/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm shadow-md shadow-amber-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Dish</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Items
            </span>
            <p className="text-2xl font-bold text-slate-900">{items.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Available
            </span>
            <p className="text-2xl font-bold text-emerald-700">{availableCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Sold Out
            </span>
            <p className="text-2xl font-bold text-red-700">{soldOutCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Categories
            </span>
            <p className="text-2xl font-bold text-slate-900">{categoryCount}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Menu Items ({items.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Sorted by display order
          </span>
        </div>

        {dbError ? (
          <div className="p-6 m-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
            <h3 className="text-sm font-bold">Database Error</h3>
            <p className="text-xs">{dbError}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
              <UtensilsCrossed className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No menu items yet</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Start building your restaurant menu by adding your first dish or drink.
            </p>
            <Link
              href="/admin/new"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 rounded-xl transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Dish Now</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-20">Photo</th>
                  <th className="py-3.5 px-4">Dish Name</th>
                  <th className="py-3.5 px-4 w-36">Category</th>
                  <th className="py-3.5 px-4 w-28">Price</th>
                  <th className="py-3.5 px-4 w-32">Status</th>
                  <th className="py-3.5 px-4 w-32 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/60 transition-colors group"
                  >
                    <td className="py-3.5 px-4">
                      <div className="w-16 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
                        <span className="line-clamp-1">{item.name}</span>
                        {item.is_featured && (
                          <Star
                            className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0"
                            aria-label="Chef's Pick"
                          />
                        )}
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5 line-clamp-1">
                        /menu/{item.slug}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {item.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900">
                      {formatPrice(item.price)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <AvailabilityToggleButton
                        id={item.id}
                        isAvailable={item.is_available}
                      />
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 justify-end">
                        <Link
                          href={`/menu/${item.slug}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                          title="View Public Dish Page"
                          target="_blank"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/admin/edit/${item.id}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          title="Edit Dish"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <DeleteMenuButton id={item.id} name={item.name} />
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
