"use client";

import { useActionState } from "react";
import { updatePassword } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/submit-button";
import { Notice } from "@/components/notice";

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(updatePassword, null);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <Notice tone="error">{state.error}</Notice>
      )}

      <div>
        <label className="field-label" htmlFor="password">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          className="input-field"
        />
      </div>

      <div>
        <label className="field-label" htmlFor="confirmPassword">
          Confirm new password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          className="input-field"
        />
      </div>

      <SubmitButton className="h-12 text-base" pendingText="Updating…">Update password</SubmitButton>
    </form>
  );
}
