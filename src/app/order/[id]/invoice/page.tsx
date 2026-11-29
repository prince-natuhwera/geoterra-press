import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { formatPrice } from "@/lib/format";
import { invoiceDate, invoiceNumber } from "@/lib/receipt";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { BrandMark } from "@/components/brand-mark";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Invoice", robots: { index: false, follow: false } };

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireUser(`/order/${id}/invoice`);

  // RLS returns only the signed-in buyer's own orders (or any, for an admin).
  const { data: order } = await supabase.from("orders").select("*").eq("id", id).single();
  if (!order) notFound();

  const items = (order.items as OrderItem[] | null) ?? [];
  const inv = invoiceNumber(order.id);
  const paid = order.payment_status === "completed";
  const wa = `+${WHATSAPP_NUMBER.slice(0, 3)} ${WHATSAPP_NUMBER.slice(3, 6)} ${WHATSAPP_NUMBER.slice(6)}`;

  return (
    <div className="wrap max-w-[820px]! pb-24 pt-10 print:w-full! print:max-w-none! print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/order/${order.id}`} className="link text-sm text-muted">
          ← Back to the order
        </Link>
        {paid && (
          <div className="flex flex-wrap gap-2.5">
            <a href={`/order/${order.id}/invoice/pdf`} className="btn-primary h-11 px-6">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
              </svg>
              Download PDF
            </a>
            <PrintButton />
          </div>
        )}
      </div>

      <article className="admin-card p-8 sm:p-12 print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-8">
          <div className="flex items-center gap-3">
            <BrandMark size={36} />
            <div>
              <p className="font-display text-[1.5rem] leading-none text-ink">GeoTerra Press</p>
              <p className="mt-1.5 text-[13px] text-muted">geoterrapress.com · WhatsApp {wa}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-display text-[2rem] leading-none text-ink">{paid ? "Receipt" : "Invoice"}</p>
            <p className="mt-2 text-sm tabular-nums text-muted">{inv}</p>
          </div>
        </header>

        <dl className="grid gap-6 border-b border-line py-8 text-sm sm:grid-cols-3">
          <div>
            <dt className="label">Billed to</dt>
            <dd className="mt-1.5 text-ink">
              {order.customer_name}
              <br />
              <span className="text-muted">{order.customer_email}</span>
            </dd>
          </div>
          <div>
            <dt className="label">Date</dt>
            <dd className="mt-1.5 text-ink">{invoiceDate(order.created_at)}</dd>
          </div>
          <div>
            <dt className="label">Status</dt>
            <dd className="mt-1.5">
              <span className={`status-chip ${paid ? "status-ok" : "status-warn"}`}>{paid ? "Paid" : "Not paid"}</span>
            </dd>
          </div>
        </dl>

        <table className="mt-6 w-full text-[15px]">
          <thead>
            <tr className="border-b-2 border-ink text-left text-[13px] text-muted">
              <th className="py-3 font-medium">Item</th>
              <th className="py-3 font-medium">Format</th>
              <th className="py-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={`${item.ebookId}-${item.format ?? "ebook"}`} className="border-b border-line">
                <td className="py-4 pr-4 text-ink">{item.title}</td>
                <td className="py-4 pr-4 text-muted">{item.format === "hardcopy" ? "Printed copy" : "PDF ebook"}</td>
                <td className="py-4 text-right tabular-nums text-ink">{formatPrice(item.price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2} className="pt-6 font-medium text-ink">
                {paid ? "Total paid" : "Total due"}
              </td>
              <td className="pt-6 text-right font-display text-[1.75rem] leading-none tabular-nums text-ink">
                {formatPrice(order.total)}
              </td>
            </tr>
          </tfoot>
        </table>

        <footer className="mt-10 grid gap-6 border-t border-line pt-8 text-[13px] text-muted sm:grid-cols-2">
          <div>
            <p className="font-medium text-ink">Payment</p>
            <p className="mt-1.5">
              {paid
                ? `Paid ${order.payment_method ? `with ${order.payment_method} ` : ""}through PesaPal, in Ugandan shillings.`
                : "Awaiting payment through PesaPal."}
            </p>
            {order.pesapal_transaction_id && <p className="mt-1">Reference: {order.pesapal_transaction_id}</p>}
          </div>
          {order.shipping_address && (
            <div>
              <p className="font-medium text-ink">Delivery</p>
              <p className="mt-1.5">
                {order.shipping_address}
                {order.shipping_city ? `, ${order.shipping_city}` : ""}
                {order.customer_phone ? <><br />{order.customer_phone}</> : null}
              </p>
            </div>
          )}
        </footer>

        <p className="mt-10 text-[13px] text-muted">Thank you for buying from GeoTerra Press.</p>
      </article>
    </div>
  );
}
