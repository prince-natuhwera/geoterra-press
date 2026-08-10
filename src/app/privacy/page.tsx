export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-extrabold">
        Privacy <span className="gradient-text">Policy</span>
      </h1>
      <div className="skylight-card space-y-4 p-6 text-sm leading-relaxed text-[#334155]">
        <h2 className="font-bold text-[#0f172a]">What we collect</h2>
        <p>
          When you create an account, we store your name, email, and phone number. When you place
          an order, we store the order details (items, total, payment status) needed to fulfill
          and support that purchase.
        </p>
        <h2 className="font-bold text-[#0f172a]">Payments</h2>
        <p>
          Payments are handled entirely by PesaPal. We never receive or store your card number or
          mobile money PIN — only the payment status PesaPal reports back to us.
        </p>
        <h2 className="font-bold text-[#0f172a]">How we use your data</h2>
        <p>
          Solely to process orders, grant you access to purchased ebooks, and, if you contact us,
          to respond to support requests. We do not sell your data to third parties.
        </p>
        <h2 className="font-bold text-[#0f172a]">Your data</h2>
        <p>You can request a copy or deletion of your account data at any time by contacting us.</p>
      </div>
    </div>
  );
}
