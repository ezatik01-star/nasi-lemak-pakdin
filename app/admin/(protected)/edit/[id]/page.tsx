import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Edit } from "lucide-react";
import { getMenuItemById } from "@/lib/menu";
import MenuForm from "@/components/MenuForm";

interface EditMenuItemPageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: EditMenuItemPageProps) {
  const { id } = await params;
  const item = await getMenuItemById(Number(id));
  return {
    title: item ? `Edit: ${item.name} - Admin CMS` : "Dish Not Found",
  };
}

export default async function EditMenuItemPage({
  params,
}: EditMenuItemPageProps) {
  const { id } = await params;
  const item = await getMenuItemById(Number(id));

  if (!item) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 mb-3 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Menu Dashboard</span>
        </Link>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Edit Menu Item
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
            <Edit className="w-3 h-3" /> Edit Mode
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Update dish name, category, price, photo, or availability status.
        </p>
      </div>

      <MenuForm initialData={item} isEdit={true} />
    </div>
  );
}
