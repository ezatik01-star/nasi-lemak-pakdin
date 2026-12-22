import { Database, UtensilsCrossed } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50 py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <UtensilsCrossed className="w-4 h-4 text-amber-600" />
            <span className="font-semibold text-slate-900">Nasi Lemak Pak Din</span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-600" />
              Supabase Postgres
            </span>
          </div>

          <p className="text-sm text-slate-500 text-center sm:text-right">
            Restaurant Menu Management System &bull; Next.js App Router
          </p>
        </div>
      </div>
    </footer>
  );
}
