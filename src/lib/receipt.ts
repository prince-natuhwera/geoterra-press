import "server-only";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/format";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

type OrderItem = { ebookId: string; format?: "ebook" | "hardcopy"; title: string; price: number };

export type ReceiptOrder = {
  id: string;
  created_at: string;
  customer_name: string | null;
  customer_email: string | null;
  items: OrderItem[];
  total: number;
  pesapal_transaction_id: string | null;
  payment_method: string | null;
  shipping_address: string | null;
  shipping_city: string | null;
};

/** The number printed on the receipt and the invoice page: INV-3F2A9C1B. */
export function invoiceNumber(orderId: string) {
  return `INV-${orderId.slice(0, 8).toUpperCase()}`;
}

export function invoiceDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Kampala",
  });
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const INK = "#2a2622";
const MUTED = "#665e55";
const LINE = "#e4dbcc";
const ACCENT = "#7a4a2c";
const PAPER = "#f7f3ec";

export function receiptEmail(order: ReceiptOrder, siteUrl: string) {
  const inv = invoiceNumber(order.id);
  const date = invoiceDate(order.created_at);
  const name = order.customer_name?.trim() || "there";
  const firstName = name.split(" ")[0];
  const hasEbook = order.items.some((i) => (i.format ?? "ebook") === "ebook");
  const hasHardcopy = order.items.some((i) => i.format === "hardcopy");
  const libraryUrl = `${siteUrl}/account`;
  const invoiceUrl = `${siteUrl}/order/${order.id}/invoice`;
  const waDisplay = `+${WHATSAPP_NUMBER.slice(0, 3)} ${WHATSAPP_NUMBER.slice(3, 6)} ${WHATSAPP_NUMBER.slice(6)}`;

  const rows = order.items
    .map(
      (i) => `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid ${LINE};font-size:15px;color:${INK};">
          ${esc(i.title)}
          <div style="font-size:13px;color:${MUTED};margin-top:2px;">${i.format === "hardcopy" ? "Printed copy" : "PDF ebook"}</div>
        </td>
        <td style="padding:14px 0;border-bottom:1px solid ${LINE};font-size:15px;color:${INK};text-align:right;white-space:nowrap;vertical-align:top;">${esc(formatPrice(i.price))}</td>
      </tr>`,
    )
    .join("");

  const meta = [
    ["Invoice", inv],
    ["Date", date],
    // Both typed by the buyer at checkout: escaped like every other value here.
    ["Billed to", [order.customer_name, order.customer_email].filter((v): v is string => !!v).map(esc).join("<br>")],
    ["Paid with", order.payment_method ? `${esc(order.payment_method)} via PesaPal` : "PesaPal"],
    ...(order.pesapal_transaction_id ? [["Payment reference", esc(order.pesapal_transaction_id)]] : []),
  ]
    .map(
      ([k, v]) => `
      <tr>
        <td style="padding:4px 16px 4px 0;font-size:13px;color:${MUTED};vertical-align:top;white-space:nowrap;">${k}</td>
        <td style="padding:4px 0;font-size:13px;color:${INK};">${v}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your receipt ${inv}</title></head>
<body style="margin:0;padding:0;background:${PAPER};font-family:Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">Payment received for ${inv}. ${hasEbook ? "Your ebooks are ready to download." : "Your order is being prepared."}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf9;border:1px solid ${LINE};border-radius:14px;">
        <tr><td style="padding:32px 32px 8px;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;color:${INK};">GeoTerra Press</div>
          <div style="font-size:13px;color:${MUTED};margin-top:2px;">Receipt and invoice</div>
        </td></tr>
        <tr><td style="padding:16px 32px 0;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;color:${INK};">Thank you, ${esc(firstName)}.</div>
          <p style="font-size:15px;line-height:1.6;color:${INK};margin:12px 0 0;">
            We have received your payment of <strong>${esc(formatPrice(order.total))}</strong>.
            ${hasEbook ? "Your ebooks are in your library, ready to download now and again whenever you need them." : ""}
            ${hasHardcopy ? "Your printed copy is being prepared, and we will call you to arrange delivery." : ""}
          </p>
          ${
            hasEbook
              ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 4px;"><tr><td style="border-radius:999px;background:${ACCENT};">
              <a href="${libraryUrl}" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px;">Download your books</a>
            </td></tr></table>`
              : ""
          }
        </td></tr>
        <tr><td style="padding:28px 32px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0">${meta}</table>
        </td></tr>
        <tr><td style="padding:20px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:2px solid ${INK};">
            ${rows}
            <tr>
              <td style="padding:16px 0 0;font-size:15px;font-weight:bold;color:${INK};">Total paid</td>
              <td style="padding:16px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:${INK};text-align:right;white-space:nowrap;">${esc(formatPrice(order.total))}</td>
            </tr>
          </table>
          ${
            hasHardcopy && order.shipping_address
              ? `<p style="font-size:13px;line-height:1.6;color:${MUTED};margin:20px 0 0;"><strong style="color:${INK};">Delivery to</strong><br>${esc(order.shipping_address)}${order.shipping_city ? `, ${esc(order.shipping_city)}` : ""}</p>`
              : ""
          }
        </td></tr>
        <tr><td style="padding:28px 32px 32px;">
          <p style="font-size:13px;line-height:1.6;color:${MUTED};margin:0;border-top:1px solid ${LINE};padding-top:20px;">
            Your PDF receipt is attached. You can also <a href="${invoiceUrl}" style="color:${ACCENT};">view it online</a>.<br>
            Questions about this order? Message us on WhatsApp at <a href="https://wa.me/${WHATSAPP_NUMBER}" style="color:${ACCENT};">${waDisplay}</a> and quote ${inv}.
          </p>
        </td></tr>
      </table>
      <p style="font-size:12px;color:${MUTED};margin:16px 0 0;">GeoTerra Press · <a href="${siteUrl}" style="color:${MUTED};">geoterrapress.com</a></p>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `GeoTerra Press — receipt ${inv}`,
    "",
    `Thank you, ${firstName}. We have received your payment of ${formatPrice(order.total)}.`,
    "",
    ...order.items.map((i) => `- ${i.title} (${i.format === "hardcopy" ? "printed copy" : "PDF ebook"}): ${formatPrice(i.price)}`),
    `Total paid: ${formatPrice(order.total)}`,
    "",
    `Date: ${date}`,
    order.pesapal_transaction_id ? `Payment reference: ${order.pesapal_transaction_id}` : "",
    "",
    hasEbook ? `Download your books: ${libraryUrl}` : "",
    `PDF receipt attached. View it online: ${invoiceUrl}`,
    `Questions? WhatsApp ${waDisplay} and quote ${inv}.`,
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");

  return { subject: `Your GeoTerra Press receipt ${inv}`, html, text };
}

/**
 * Emails the receipt for a paid order, once. The row is claimed first
 * (receipt_sent_at set only where it is still empty), so the IPN webhook and
 * the buyer's return can both call this without sending two emails. If the
 * send fails the claim is released, and the next settle run tries again.
 */
export async function sendReceiptOnce(orderId: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const domain = process.env.RESEND_EMAIL_DOMAIN || "geoterrapress.com";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://geoterrapress.com";
  if (!apiKey) return;

  const admin = createAdminClient();
  const { data: claimed } = await admin
    .from("orders")
    .update({ receipt_sent_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("payment_status", "completed")
    .is("receipt_sent_at", null)
    .select(
      "id, created_at, customer_name, customer_email, items, total, pesapal_transaction_id, payment_method, shipping_address, shipping_city",
    )
    .maybeSingle();

  if (!claimed?.customer_email) return;

  const order = { ...claimed, items: (claimed.items as OrderItem[] | null) ?? [] } as ReceiptOrder;
  const { subject, html, text } = receiptEmail(order, siteUrl);
  // Imported here, not at the top: invoice-pdf imports helpers from this file.
  const { buildInvoicePdf, invoiceFilename } = await import("@/lib/invoice-pdf");
  const pdf = await buildInvoicePdf({ ...order, payment_status: "completed" });

  const { error } = await new Resend(apiKey).emails.send(
    {
      from: `GeoTerra Press <orders@${domain}>`,
      to: [order.customer_email!],
      subject,
      html,
      text,
      attachments: [{ filename: invoiceFilename(order.id), content: Buffer.from(pdf), contentType: "application/pdf" }],
    },
    { idempotencyKey: `receipt-${order.id}` },
  );

  if (error) {
    await admin.from("orders").update({ receipt_sent_at: null }).eq("id", order.id);
    throw new Error(`Receipt email failed for ${order.id}: ${error.message}`);
  }
}
