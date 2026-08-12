"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/submit-button";

export function LoginForm({
  signedUp,
  passwordReset,
  resetError,
}: {
  signedUp: boolean;
  passwordReset?: boolean;
  resetError?: boolean;
}) {
  const [state, formAction] = useActionState(signIn, null);

  return (
    <form action={formAction} className="space-y-4">
      {signedUp && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Account created. Sign in below.
        </p>
      )}
      {passwordReset && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Password updated. Sign in with your new password.
        </p>
      )}
      {resetError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          That password reset link is invalid or has expired. Request a new one below.
        </p>
      )}
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{state.error}</p>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className="input-field" />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="block text-sm font-medium text-[#334155]" htmlFor="password">
            Password
          </label>
          <Link href="/forgot-password" className="text-xs font-medium text-[#0ea5e9] hover:underline">
            Forgot password?
          </Link>
        </div>
        <input id="password" name="password" type="password" required className="input-field" />
      </div>

      <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>

      <p className="text-center text-sm text-[#64748b]">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-medium text-[#0ea5e9] hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}
