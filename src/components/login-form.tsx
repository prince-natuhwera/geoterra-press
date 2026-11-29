"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/lib/auth-actions";
import { withNext } from "@/lib/safe-next";
import { SubmitButton } from "@/components/submit-button";
import { Notice } from "@/components/notice";

export function LoginForm({
  next,
  notice,
}: {
  next: string | null;
  notice?: { tone: "ok" | "error" | "info"; text: string } | null;
}) {
  const [state, formAction] = useActionState(signIn, null);

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      {notice && !state?.error && <Notice tone={notice.tone}>{notice.text}</Notice>}
      {state?.error && <Notice tone="error">{state.error}</Notice>}

      <div>
        <label className="field-label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input-field" />
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label className="field-label" htmlFor="password">
            Password
          </label>
          <Link href="/forgot-password" className="link-accent text-[13px]">
            Forgot it?
          </Link>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="input-field"
        />
      </div>

      <SubmitButton pendingText="Signing in…" className="h-12 text-base">
        Sign in
      </SubmitButton>

      <p className="border-t border-line pt-5 text-center text-sm text-muted">
        New here?{" "}
        <Link href={withNext("/signup", next)} className="link-accent font-medium">
          Create an account
        </Link>
      </p>
    </form>
  );
}
