import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { formatPrice } from "@/lib/format";
import { getSignedDownloadUrl } from "@/lib/downloads";
import { ClearCartOnce } from "@/components/clear-cart-once";

export const metadata: Metadata = { title: "Order details", robots: { index: false, follow: false } };

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

function statusCopy(paymentStatus: string) {
  switch (paymentStatus) {
    case "completed":
      return { title: "Payment successful", tone: "text-emerald-700 bg-emerald-50" };
    case "pending":
      return { title: "Waiting for payment confirmation", tone: "text-amber-700 bg-amber-50" };
    case "failed":
      return { title: "Payment failed", tone: "text-red-600 bg-red-50" };
    case "expired":
      return {
        title: "Payment window expired — please place a new order",
        tone: "text-red-600 bg-red-50",
      };
    default:
      return { title: "Payment cancelled", tone: "text-red-600 bg-red-50" };
  }
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ justPaid?: string; payment_error?: string }>;
}) {
  const { id } = await params;
  const { justPaid, payment_error } = await searchParams;
  const { supabase, user } = await requireUser();

  const { data: order } = await supabase.from("orders").select("*").eq("id", id).single();
  if (!order) notFound();

  const items = (order.items as OrderItem[] | null) ?? [];
  const copy = statusCopy(order.payment_status);

  const downloadLinks =
    order.payment_status === "completed"
      ? await Promise.all(
          items.map(async (item) => ({
            item,
            // Hardcopy lines are a physical good — never look up a download link for them.
            url:
              (item.format ?? "ebook") === "ebook"
                ? await getSignedDownloadUrl(supabase, user.id, item.ebookId)
                : null,
          })),
        )
      : [];

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      {justPaid === "1" && (
        <ClearCartOnce
          items={items.map((item) => ({ ebookId: item.ebookId, format: item.format ?? "ebook" }))}
        />
      )}

      <h1 className="mb-6 text-2xl font-extrabold">Order {order.id.slice(0, 8)}</h1>

      <div className={`mb-6 rounded-lg px-4 py-3 text-sm font-semibold ${copy.tone}`}>
        {copy.title}
      </div>

      {payment_error === "1" && (
        <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          We couldn&apos;t start your payment. Your order was saved as pending — please contact
          support or try again shortly.
        </p>
      )}

      {order.payment_status === "pending" && (
        <p className="mb-6 text-sm text-[#64748b]">
          This page updates automatically once PesaPal confirms your payment. Refresh in a moment
          if you just paid.
        </p>
      )}

      <div className="skylight-card divide-y divide-black/5 p-0">
        {downloadLinks.length > 0
          ? downloadLinks.map(({ item, url }) => (
              <div key={`${item.ebookId}-${item.format ?? "ebook"}`} className="flex items-center justify-between p-4">
                <span>
                  {item.title}
                  {item.format === "hardcopy" && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#64748b]">
                      Hardcopy
                    </span>
                  )}
                </span>
                {item.format === "hardcopy" ? (
                  <span className="text-sm text-[#64748b]">Ships to your address</span>
                ) : url ? (
                  <a href={url} className="btn-primary h-9 px-4 text-sm">
                    Download PDF
                  </a>
                ) : (
                  <span className="text-sm text-[#94a3b8]">Link unavailable</span>
                )}
              </div>
            ))
          : items.map((item) => (
              <div key={`${item.ebookId}-${item.format ?? "ebook"}`} className="flex items-center justify-between p-4">
                <span>{item.title}</span>
                <span className="text-sm text-[#64748b]">{formatPrice(item.price)}</span>
              </div>
            ))}
      </div>

      <p className="mt-6 text-right font-bold">Total: {formatPrice(order.total)}</p>

      <Link href="/account" className="mt-8 inline-block text-sm font-semibold text-[#0ea5e9] hover:underline">
        View all orders
      </Link>
    </div>
  );
}
