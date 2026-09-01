import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="skylight-card p-8">
        <h1 className="mb-6 text-2xl font-extrabold">
          Reset your <span className="gradient-text">password</span>
        </h1>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
