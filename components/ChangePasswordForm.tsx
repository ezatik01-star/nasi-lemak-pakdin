"use client";

import { useActionState } from "react";
import { changePasswordAction, type AuthActionResponse } from "@/actions/auth";
import { CheckCircle2, AlertCircle, KeyRound, Loader2 } from "lucide-react";

export default function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState<
    AuthActionResponse | null,
    FormData
  >(changePasswordAction, null);

  return (
    <form action={formAction} className="space-y-5 max-w-md">
      {state?.error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      {state?.success && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="current_password"
          className="block text-sm font-semibold text-slate-800"
        >
          Current Password
        </label>
        <input
          id="current_password"
          name="current_password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-sm text-slate-900"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="new_password"
          className="block text-sm font-semibold text-slate-800"
        >
          New Password
        </label>
        <input
          id="new_password"
          name="new_password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="Minimum 6 characters"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-sm text-slate-900"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="confirm_password"
          className="block text-sm font-semibold text-slate-800"
        >
          Confirm New Password
        </label>
        <input
          id="confirm_password"
          name="confirm_password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 text-sm text-slate-900"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm shadow-sm disabled:opacity-50 transition-all"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Updating...</span>
          </>
        ) : (
          <>
            <KeyRound className="w-4 h-4" />
            <span>Update Password</span>
          </>
        )}
      </button>
    </form>
  );
}
