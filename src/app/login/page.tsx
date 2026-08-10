import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ signedUp?: string }>;
}) {
  const { signedUp } = await searchParams;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <div className="skylight-card p-8">
        <h1 className="mb-6 text-2xl font-extrabold">
          Welcome <span className="gradient-text">back</span>
        </h1>
        <LoginForm signedUp={signedUp === "1"} />
      </div>
    </div>
  );
}
