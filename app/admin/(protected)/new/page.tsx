import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import MenuForm from "@/components/MenuForm";

export const metadata = {
  title: "Add New Dish - Admin CMS",
};

export default function NewMenuItemPage() {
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
            Add New Menu Item
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
            <Sparkles className="w-3 h-3" /> New
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Fill out the dish details below to publish it to your Supabase restaurant menu.
        </p>
      </div>

      <MenuForm />
    </div>
  );
}
