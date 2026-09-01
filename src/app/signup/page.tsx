import type { Metadata } from "next";
import { SignupForm } from "@/components/signup-form";

export const metadata: Metadata = { title: "Sign up", robots: { index: false, follow: false } };

export default function SignupPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="skylight-card p-8">
        <h1 className="mb-6 text-2xl font-extrabold">
          Create your <span className="gradient-text">account</span>
        </h1>
        <SignupForm />
      </div>
    </div>
  );
}
