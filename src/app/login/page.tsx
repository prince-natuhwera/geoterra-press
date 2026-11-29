import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/auth-shell";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string;
    signedUp?: string;
    checkEmail?: string;
    passwordReset?: string;
    resetError?: string;
  }>;
}) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const checkingOut = next === "/checkout";

  const notice =
    sp.checkEmail === "1"
      ? { tone: "info" as const, text: "Account created. Open the link we just emailed you, then sign in here." }
      : sp.signedUp === "1"
        ? { tone: "ok" as const, text: "Account created. Sign in below." }
        : sp.passwordReset === "1"
          ? { tone: "ok" as const, text: "Password updated. Sign in with your new password." }
          : sp.resetError === "1"
            ? { tone: "error" as const, text: "That link is invalid or has expired. Use Forgot it? to get a new one." }
            : null;

  return (
    <AuthShell
      title={checkingOut ? "Sign in to check out" : "Sign in"}
      lead={
        checkingOut
          ? "Your cart is saved. Sign in, or create an account, and you go straight to payment."
          : "Your library and orders are waiting."
      }
    >
      <LoginForm next={next} notice={notice} />
    </AuthShell>
  );
}
