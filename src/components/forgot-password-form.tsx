"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/submit-button";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(requestPasswordReset, null);

  if (state?.success) {
    return (
      <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
        If an account exists for that email, we&apos;ve sent a link to reset your password.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{state.error}</p>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className="input-field" />
      </div>

      <SubmitButton pendingText="Sending…">Send reset link</SubmitButton>

      <p className="text-center text-sm text-[#64748b]">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-[#0ea5e9] hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
