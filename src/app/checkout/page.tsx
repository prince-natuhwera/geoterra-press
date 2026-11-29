import type { Metadata } from "next";
import { requireUser } from "@/lib/require-user";
import { CheckoutForm } from "@/components/checkout-form";
import { BuySteps } from "@/components/buy-steps";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const { supabase, user } = await requireUser("/checkout");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  return (
    <div className="wrap pb-24 pt-10 lg:pt-14">
      <BuySteps current={2} />
      <h1 className="display-lg mt-6">Checkout</h1>
      <p className="mt-3 max-w-xl text-muted">
        Check your details, then pay on PesaPal&apos;s secure page. Ebooks appear in your library as soon as payment
        clears.
      </p>
      <CheckoutForm defaultName={profile?.full_name ?? ""} defaultEmail={user.email ?? ""} />
    </div>
  );
}
