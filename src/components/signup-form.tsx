"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "@/lib/auth-actions";
import { withNext } from "@/lib/safe-next";
import { SubmitButton } from "@/components/submit-button";
import { Notice } from "@/components/notice";

export function SignupForm({ next }: { next: string | null }) {
  const [state, formAction] = useActionState(signUp, null);

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {state?.error && <Notice tone="error">{state.error}</Notice>}

      <div>
        <label className="field-label" htmlFor="fullName">
          Full name
        </label>
        <input id="fullName" name="fullName" type="text" autoComplete="name" required className="input-field" />
      </div>

      <div>
        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input-field" />
        <p className="field-hint">Your receipts go here.</p>
      </div>

      <div>
        <label className="field-label" htmlFor="password">
          Password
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
        <p className="field-hint">At least 6 characters.</p>
      </div>

      <SubmitButton pendingText="Creating your account…" className="h-12 text-base">
        {next === "/checkout" ? "Create account and continue" : "Create account"}
      </SubmitButton>

      <p className="border-t border-line pt-5 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href={withNext("/login", next)} className="link-accent font-medium">
          Sign in
        </Link>
      </p>
    </form>
  );
}
