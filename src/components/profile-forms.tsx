"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/lib/auth-actions";
import { SubmitButton } from "@/components/submit-button";
import { Notice } from "@/components/notice";

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const [state, formAction] = useActionState(updateProfile, null);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {state?.success && <Notice tone="ok">Your details are saved.</Notice>}
      <div>
        <label className="field-label" htmlFor="fullName">
          Full name
        </label>
        <input id="fullName" name="fullName" defaultValue={name} autoComplete="name" required className="input-field" />
        <p className="field-hint">Printed on your receipts.</p>
      </div>
      <div>
        <label className="field-label" htmlFor="profileEmail">
          Email
        </label>
        <input id="profileEmail" value={email} readOnly disabled className="input-field opacity-70" />
        <p className="field-hint">Your sign-in and where receipts are sent. Message us to change it.</p>
      </div>
      <div>
        <label className="field-label" htmlFor="phone">
          Phone <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          defaultValue={phone}
          placeholder="0771 234 567"
          className="input-field"
        />
      </div>
      <SubmitButton pendingText="Saving…" className="h-11 sm:w-auto! sm:px-7">
        Save details
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePassword, null);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {state?.success && <Notice tone="ok">Password changed. Use it next time you sign in.</Notice>}
      <div>
        <label className="field-label" htmlFor="password">
          New password
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={6} required className="input-field" />
      </div>
      <div>
        <label className="field-label" htmlFor="confirmPassword">
          Repeat it
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
          className="input-field"
        />
      </div>
      <SubmitButton pendingText="Changing…" variant="secondary" className="h-11 sm:w-auto! sm:px-7">
        Change password
      </SubmitButton>
    </form>
  );
}
