import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that apply when you create an account and purchase ebooks or hardcopy editions from GeoTerra Press.",
  alternates: { canonical: "/terms" },
};

const toc = [
  { id: "what-youre-buying", label: "1. What you're buying" },
  { id: "accounts", label: "2. Accounts" },
  { id: "content", label: "3. Content" },
  { id: "payments", label: "4. Payments" },
  { id: "shipping", label: "5. Shipping of hardcopy editions" },
  { id: "changes", label: "6. Changes" },
];

export default function TermsPage() {
  return (
    <LegalPageLayout
      eyebrow="LEGAL"
      heading={
        <>
          Terms of <span className="gradient-text">Service</span>
        </>
      }
      intro="By creating an account and purchasing on GeoTerra Press, you agree to the terms below."
      toc={toc}
    >
      <h2 id="what-youre-buying" className="font-bold text-[#0f172a]">
        1. What you&apos;re buying
      </h2>
      <p>
        For the ebook (digital) format, each purchase grants you a personal, non-transferable
        license to download and read the PDF for your own use. You may not resell, redistribute,
        or publicly share the file.
      </p>
      <p>
        For titles that also offer a printed hardcopy edition, buying that format is a purchase of
        a physical book — it does not include a license to the digital PDF, and does not create
        download access. If you want both formats, add both to your order.
      </p>

      <h2 id="accounts" className="font-bold text-[#0f172a]">
        2. Accounts
      </h2>
      <p>
        An account is required to purchase and to keep access to your past purchases. You are
        responsible for keeping your login credentials secure.
      </p>

      <h2 id="content" className="font-bold text-[#0f172a]">
        3. Content
      </h2>
      <p>
        Descriptions of any book&apos;s subject matter (including any advice or strategies
        discussed) are informational only and not a guarantee of results.
      </p>

      <h2 id="payments" className="font-bold text-[#0f172a]">
        4. Payments
      </h2>
      <p>
        Payments are processed by PesaPal. We never see or store your card or mobile money
        credentials.
      </p>

      <h2 id="shipping" className="font-bold text-[#0f172a]">
        5. Shipping of hardcopy editions
      </h2>
      <p>
        Hardcopy orders are fulfilled manually — there is no automated courier integration or
        tracking number. We ship using the address you provide at checkout and update your
        order&apos;s status as it&apos;s prepared and shipped; delivery timelines vary by
        location. Please make sure your shipping address and phone number are correct before
        confirming payment.
      </p>

      <h2 id="changes" className="font-bold text-[#0f172a]">
        6. Changes
      </h2>
      <p>These terms may be updated from time to time; continued use means you accept the changes.</p>
    </LegalPageLayout>
  );
}
