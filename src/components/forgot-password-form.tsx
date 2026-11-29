"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/submit-button";
import { Notice } from "@/components/notice";

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(requestPasswordReset, null);

  if (state?.success) {
    return (
      <Notice tone="ok">If an account exists for that email, we&apos;ve sent a link to reset your password.</Notice>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <Notice tone="error">{state.error}</Notice>
      )}

      <div>
        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input-field" />
      </div>

      <SubmitButton className="h-12 text-base" pendingText="Sending…">Send reset link</SubmitButton>

      <p className="text-center text-sm text-muted">
        Remembered it?{" "}
        <Link href="/login" className="link-accent font-medium">
          Sign in
        </Link>
      </p>
    </form>
  );
}
