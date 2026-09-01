"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/submit-button";

export function SignupForm() {
  const [state, formAction] = useActionState(signUp, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{state.error}</p>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="fullName">
          Full name
        </label>
        <input id="fullName" name="fullName" type="text" required className="input-field" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className="input-field" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className="input-field"
        />
        <p className="mt-1.5 text-xs text-[#64748b]">At least 6 characters.</p>
      </div>

      <SubmitButton pendingText="Creating account…">Create account</SubmitButton>

      <p className="text-center text-sm text-[#64748b]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[#0ea5e9] hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
