export const metadata = { title: "Refund Policy" };

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-extrabold">
        Refund <span className="gradient-text">Policy</span>
      </h1>
      <div className="skylight-card space-y-4 p-6 text-sm leading-relaxed text-[#334155]">
        <p>
          Because every ebook is a digital product delivered instantly and can be sampled for
          free before purchase, <strong>all sales are final</strong> once the full PDF has been
          unlocked on your account.
        </p>
        <h2 className="font-bold text-[#0f172a]">Exceptions</h2>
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
      </div>
    </div>
  );
}
