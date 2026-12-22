import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Login - Nasi Lemak Pak Din",
};

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const { next } = await searchParams;

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl p-7 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Admin Panel Login
            </h1>
            <p className="text-sm text-slate-500">
              Sign in with your username and password to manage the restaurant
              menu.
            </p>
          </div>

          <LoginForm nextPath={next} />
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-amber-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Public Menu</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
