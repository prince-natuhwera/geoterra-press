import type { Metadata } from "next";
import { requireUser } from "@/lib/require-user";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-extrabold">
        <span className="gradient-text">Checkout</span>
      </h1>
      <CheckoutForm defaultName={profile?.full_name ?? ""} defaultEmail={user.email ?? ""} />
    </div>
  );
}
