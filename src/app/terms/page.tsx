export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-extrabold">
        Terms of <span className="gradient-text">Service</span>
      </h1>
      <div className="skylight-card space-y-4 p-6 text-sm leading-relaxed text-[#334155]">
        <p>
          By creating an account and purchasing on GeoTerra Press, you agree to the terms
          below.
        </p>
        <h2 className="font-bold text-[#0f172a]">1. What you&apos;re buying</h2>
        <p>
          For the ebook (digital) format, each purchase grants you a personal, non-transferable
          license to download and read the PDF for your own use. You may not resell,
          redistribute, or publicly share the file.
        </p>
        <p>
          For titles that also offer a printed hardcopy edition, buying that format is a purchase
          of a physical book — it does not include a license to the digital PDF, and does not
          create download access. If you want both formats, add both to your order.
        </p>
        <h2 className="font-bold text-[#0f172a]">2. Accounts</h2>
        <p>
          An account is required to purchase and to keep access to your past purchases. You are
          responsible for keeping your login credentials secure.
        </p>
        <h2 className="font-bold text-[#0f172a]">3. Content</h2>
        <p>
          Descriptions of any book&apos;s subject matter (including any advice or strategies
          discussed) are informational only and not a guarantee of results.
        </p>
        <h2 className="font-bold text-[#0f172a]">4. Payments</h2>
        <p>
          Payments are processed by PesaPal. We never see or store your card or mobile money
          credentials.
        </p>
        <h2 className="font-bold text-[#0f172a]">5. Shipping of hardcopy editions</h2>
        <p>
          Hardcopy orders are fulfilled manually — there is no automated courier integration or
          tracking number. We ship using the address you provide at checkout and update your
          order&apos;s status as it&apos;s prepared and shipped; delivery timelines vary by
          location. Please make sure your shipping address and phone number are correct before
          confirming payment.
        </p>
        <h2 className="font-bold text-[#0f172a]">6. Changes</h2>
        <p>These terms may be updated from time to time; continued use means you accept the changes.</p>
      </div>
    </div>
  );
}
