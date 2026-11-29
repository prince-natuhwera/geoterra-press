import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal-page-layout";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "When GeoTerra Press issues refunds for ebooks and printed hardcopy editions, and how to request one.",
  alternates: { canonical: "/refund-policy" },
};

const toc = [
  { id: "exceptions", label: "Exceptions" },
  { id: "hardcopy", label: "Printed hardcopy editions" },
];

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      eyebrow="LEGAL"
      heading={
        <>
          Refund <span className="gradient-text">Policy</span>
        </>
      }
      intro="Digital sales are final by default, with narrow exceptions — hardcopy editions follow their own rule."
      toc={toc}
    >
      <p>
        Because every ebook is a digital product delivered instantly, with its contents described
        on the book page before purchase, <strong>all sales are final</strong> once the full PDF has been unlocked
        on your account.
      </p>

      <h2 id="exceptions" className="font-medium text-ink">
        Exceptions
      </h2>
      <p>We will issue a refund if:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>You were charged but never received access to the ebook due to a technical fault.</li>
        <li>You were charged twice for the same order.</li>
        <li>The file delivered is corrupted or doesn&apos;t match the listing.</li>
      </ul>
      <p>
        To request a refund under one of these exceptions, contact us with your order number
        within 7 days of purchase.
      </p>

      <h2 id="hardcopy" className="font-medium text-ink">
        Printed hardcopy editions
      </h2>
      <p>
        For titles that also offer a printed hardcopy, that part of your order is a physical good
        and is handled separately from the digital-delivery rule above:
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>You may cancel a hardcopy line for a refund any time before it ships.</li>
        <li>
          We will replace or refund a hardcopy that arrives damaged, defective, or is lost in
          transit — contact us with your order number and, where possible, a photo of the item.
        </li>
        <li>
          Once a hardcopy has shipped undamaged, general &quot;change of mind&quot; returns are
          not accepted, given each order is printed for that purchase.
        </li>
      </ul>
      <p>
        A single order can contain both a digital and a hardcopy line for the same title — each
        line is refunded independently under the rule that applies to it.
      </p>
    </LegalPageLayout>
  );
}
