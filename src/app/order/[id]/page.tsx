import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/require-user";
import { formatPrice } from "@/lib/format";
import { downloadHref } from "@/lib/downloads";
import { whatsappUrl } from "@/lib/whatsapp";
import { ClearCartOnce } from "@/components/clear-cart-once";
import { BookCover } from "@/components/book-cover";
import { BuySteps } from "@/components/buy-steps";
import { Notice } from "@/components/notice";
import { OrderStatusPoller } from "@/components/order-status-poller";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

const STATUS = {
  completed: {
    title: "Payment received",
    body: "Your ebooks are ready. They are also kept in your library to download again later.",
    tone: "ok",
  },
  pending: {
    title: "Waiting for your payment",
    body: "Approve the payment on your phone if PesaPal asked you to. We will show your downloads here once it clears.",
    tone: "warn",
  },
  failed: {
    title: "The payment did not go through",
    body: "You have not been charged for this order. Try again from your cart, or message us if money left your account.",
    tone: "error",
  },
  expired: {
    title: "This payment window closed",
    body: "The order timed out before payment arrived. Add the books to your cart again to place a new order.",
    tone: "error",
  },
  cancelled: {
    title: "This order was cancelled",
    body: "Nothing was charged. Your cart is still there if you want to try again.",
    tone: "error",
  },
} as const;

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ justPaid?: string; payment_error?: string }>;
}) {
  const { id } = await params;
  const { justPaid, payment_error } = await searchParams;
  const { supabase } = await requireUser(`/order/${id}`);

  const { data: order } = await supabase.from("orders").select("*").eq("id", id).single();
  if (!order) notFound();

  const items = (order.items as OrderItem[] | null) ?? [];
  const ref = order.id.slice(0, 8).toUpperCase();
  const status = STATUS[order.payment_status as keyof typeof STATUS] ?? STATUS.cancelled;
  const paid = order.payment_status === "completed";

  const { data: books } = await supabase
    .from("ebooks")
    .select("id, author, cover_url, categories(name)")
    .in("id", [...new Set(items.map((i) => i.ebookId))]);
  const bookById = new Map((books ?? []).map((b) => [b.id, b]));

  return (
    <div className="wrap pb-24 pt-10 lg:pt-14">
      {/* Only once the money is in: a failed or cancelled payment keeps the cart. */}
      {justPaid === "1" && paid && (
        <ClearCartOnce items={items.map((item) => ({ ebookId: item.ebookId, format: item.format ?? "ebook" }))} />
      )}

      <BuySteps current={paid ? 3 : 2} />

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Order {ref}</p>
          <h1 className="display-lg mt-2">{status.title}</h1>
          <p className="mt-3 max-w-xl text-muted">{status.body}</p>
          {paid && order.receipt_sent_at && order.customer_email && (
            <p className="mt-2 text-sm text-muted">
              A receipt has been emailed to <span className="text-ink">{order.customer_email}</span>.
            </p>
          )}
          {order.payment_status === "pending" && <OrderStatusPoller orderRef={ref} />}

          {payment_error === "1" && (
            <Notice tone="error" className="mt-6">
              We couldn&apos;t open PesaPal for this order. It is saved as pending: try again in a moment, or message
              us and we will sort it out.
            </Notice>
          )}

          <ul className="admin-card mt-8 overflow-hidden" aria-label="Books in this order">
            {items.map((item) => {
              const book = bookById.get(item.ebookId);
              const hardcopy = item.format === "hardcopy";
              return (
                <li key={`${item.ebookId}-${item.format ?? "ebook"}`} className="line-item flex-wrap sm:flex-nowrap">
                  <span className="line-thumb" aria-hidden="true">
                    <BookCover
                      title={item.title}
                      author={book?.author}
                      category={book?.categories?.name}
                      coverUrl={book?.cover_url}
                      sizes="52px"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[1.15rem] leading-snug text-ink">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {hardcopy ? "Printed copy" : "PDF ebook"} · {formatPrice(item.price)}
                    </p>
                  </div>
                  {paid &&
                    (hardcopy ? (
                      <span className="status-chip status-warn">
                        {order.shipping_status === "shipped"
                          ? "On its way"
                          : order.shipping_status === "delivered"
                            ? "Delivered"
                            : "Being prepared"}
                      </span>
                    ) : (
                      <a href={downloadHref(item.ebookId)} className="btn-primary h-10 px-5 text-sm">
                        <DownloadIcon />
                        Download PDF
                      </a>
                    ))}
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="admin-card p-6">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Order</dt>
                <dd className="font-medium tabular-nums text-ink">{ref}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Placed</dt>
                <dd className="text-ink">
                  {new Date(order.created_at).toLocaleDateString("en-UG", { day: "numeric", month: "short", year: "numeric" })}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
                <dt className="font-medium text-ink">Total</dt>
                <dd className="font-display text-[1.6rem] leading-none tabular-nums text-ink">{formatPrice(order.total)}</dd>
              </div>
            </dl>
            <div className="mt-6 grid gap-2.5">
              <Link href="/account" className="btn-secondary h-11">
                Your library
              </Link>
              {paid && (
                <Link href={`/order/${order.id}/invoice`} className="btn-secondary h-11">
                  View receipt
                </Link>
              )}
              {!paid && order.payment_status !== "pending" && (
                <Link href="/cart" className="btn-primary h-11">
                  Back to your cart
                </Link>
              )}
            </div>
            <p className="mt-5 border-t border-line pt-5 text-[13px] text-muted">
              A problem with this order?{" "}
              <a
                href={whatsappUrl(`Hello GeoTerra Press, I need help with order ${ref}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="link-accent"
              >
                Message us on WhatsApp
              </a>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function DownloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
    </svg>
  );
}
