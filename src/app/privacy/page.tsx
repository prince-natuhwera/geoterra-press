import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What GeoTerra Press collects, how payments are handled, and how your account data is used.",
  alternates: { canonical: "/privacy" },
};

const toc = [
  { id: "what-we-collect", label: "What we collect" },
  { id: "payments", label: "Payments" },
  { id: "how-we-use", label: "How we use your data" },
  { id: "your-data", label: "Your data" },
];

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      eyebrow="LEGAL"
      heading={
        <>
          Privacy <span className="gradient-text">Policy</span>
        </>
      }
      intro="How we collect, use, and protect your information when you shop with us."
      toc={toc}
    >
      <h2 id="what-we-collect" className="font-bold text-[#0f172a]">
        What we collect
      </h2>
      <p>
        When you create an account, we store your name, email, and phone number. When you place
        an order, we store the order details (items, total, payment status) needed to fulfill
        and support that purchase.
      </p>

      <h2 id="payments" className="font-bold text-[#0f172a]">
        Payments
      </h2>
      <p>
        Payments are handled entirely by PesaPal. We never receive or store your card number or
        mobile money PIN — only the payment status PesaPal reports back to us.
      </p>

      <h2 id="how-we-use" className="font-bold text-[#0f172a]">
        How we use your data
      </h2>
      <p>
        Solely to process orders, grant you access to purchased ebooks, and, if you contact us,
        to respond to support requests. We do not sell your data to third parties.
      </p>

      <h2 id="your-data" className="font-bold text-[#0f172a]">
        Your data
      </h2>
      <p>You can request a copy or deletion of your account data at any time by contacting us.</p>
    </LegalPageLayout>
  );
}
