import Link from "next/link";
import { requireAdminSession } from "@/lib/auth";
import { logoutAdminAction } from "@/actions/auth";
import {
  LayoutDashboard,
  PlusCircle,
  KeyRound,
  LogOut,
  UserCheck,
} from "lucide-react";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 w-full space-y-6">
      {/* Admin Sub-bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Menu Dashboard</span>
          </Link>
          <Link
            href="/admin/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Dish</span>
          </Link>
          <Link
            href="/admin/account"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Change Password</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              Signed in as <strong className="text-slate-900">{session.username}</strong>
            </span>
          </span>

          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200/80 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </form>
        </div>
      </div>

      {children}
    </div>
  );
}
