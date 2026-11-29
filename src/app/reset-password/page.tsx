import type { Metadata } from "next";
import { requireUser } from "@/lib/require-user";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  // Reaching this page requires an active session — the recovery link's
  // /auth/callback redirect is what establishes it via the exchanged code.
  await requireUser();

  return (
    <AuthShell title="Choose a new password" aside={false}>
      <ResetPasswordForm />
    </AuthShell>
  );
}
