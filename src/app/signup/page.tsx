import type { Metadata } from "next";
import { SignupForm } from "@/components/signup-form";
import { AuthShell } from "@/components/auth-shell";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Create an account", robots: { index: false, follow: false } };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  const checkingOut = next === "/checkout";

  return (
    <AuthShell
      title="Create your account"
      lead={
        checkingOut
          ? "One step before payment. Your cart is saved."
          : "Takes a minute. Your books are kept here after you buy them."
      }
    >
      <SignupForm next={next} />
    </AuthShell>
  );
}
