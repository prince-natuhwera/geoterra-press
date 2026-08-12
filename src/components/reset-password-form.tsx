"use client";

import { useActionState } from "react";
import { updatePassword } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/submit-button";

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(updatePassword, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{state.error}</p>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="password">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className="input-field"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="confirmPassword">
          Confirm new password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={6}
          className="input-field"
        />
      </div>

      <SubmitButton pendingText="Updating…">Update password</SubmitButton>
    </form>
  );
}
