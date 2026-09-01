import type { Metadata } from "next";
import { requireUser } from "@/lib/require-user";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  // Reaching this page requires an active session — the recovery link's
  // /auth/callback redirect is what establishes it via the exchanged code.
  await requireUser();

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="skylight-card p-8">
        <h1 className="mb-6 text-2xl font-extrabold">
          Set a <span className="gradient-text">new password</span>
        </h1>
        <ResetPasswordForm />
      </div>
    </div>
  );
}
