import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { requireAdminSession } from "@/lib/auth";
import ChangePasswordForm from "@/components/ChangePasswordForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Account & Password - Nasi Lemak Pak Din",
};

export default async function AdminAccountPage() {
  const session = await requireAdminSession();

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
            Admin Account Settings
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
            <KeyRound className="w-3 h-3" /> Security
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Signed in as <strong className="text-slate-800">{session.username}</strong> ({session.displayName}). Update your admin password below.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
        <ChangePasswordForm />
      </div>
    </div>
  );
}
