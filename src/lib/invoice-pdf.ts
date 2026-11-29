import "server-only";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { formatPrice } from "@/lib/format";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { invoiceDate, invoiceNumber, type ReceiptOrder } from "@/lib/receipt";

// The press palette, as PDF colours.
const INK = rgb(0x2a / 255, 0x26 / 255, 0x22 / 255);
const MUTED = rgb(0x66 / 255, 0x5e / 255, 0x55 / 255);
const LINE = rgb(0xe4 / 255, 0xdb / 255, 0xcc / 255);
const ACCENT = rgb(0x7a / 255, 0x4a / 255, 0x2c / 255);
const OK_BG = rgb(0xe5 / 255, 0xf0 / 255, 0xe6 / 255);
const OK_INK = rgb(0x1f / 255, 0x6b / 255, 0x3a / 255);
const WARN_BG = rgb(0xf6 / 255, 0xea / 255, 0xd2 / 255);
const WARN_INK = rgb(0x85 / 255, 0x5a / 255, 0x12 / 255);

const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const M = 56; // margin

// The brand mark (see components/brand-mark.tsx), on its 32-unit grid.
const MARK_PATHS = [
  "M 6 1 L 26 1 C 28.8 1 31 3.2 31 6 L 31 26 C 31 28.8 28.8 31 26 31 L 6 31 C 3.2 31 1 28.8 1 26 L 1 6 C 1 3.2 3.2 1 6 1 Z",
  "M 6.5 22.5 C 7.7 15.7 11.7 9.9 16.9 9.9 C 21.5 9.9 25.5 14.2 25.5 19.3 C 25.5 21.5 25 22.5 24.6 23.3",
  "M 11 23 C 11.8 18.6 14.3 15 17.4 15 C 20.1 15 22.2 17.5 22.2 20.6 C 22.2 21.7 22 22.4 21.8 23",
  "M 15.4 23 C 15.8 21 16.7 19.6 17.9 19.6 C 19 19.6 19.7 20.6 19.7 22",
];

/** Replace anything the standard PDF fonts cannot draw, so a title never breaks the file. */
function safe(font: PDFFont, text: string) {
  const supported = new Set(font.getCharacterSet());
  return [...text.replace(/[  ]/g, " ")]
    .map((ch) => {
      if (supported.has(ch.codePointAt(0)!)) return ch;
      const base = ch.normalize("NFD")[0]; // "ā" → "a"
      return supported.has(base.codePointAt(0)!) ? base : "?";
    })
    .join("");
}

function wrap(font: PDFFont, text: string, size: number, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A one-page (or longer, for big orders) A4 receipt in the press style. */
export async function buildInvoicePdf(order: ReceiptOrder & { payment_status?: string }) {
  const doc = await PDFDocument.create();
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const sansBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const inv = invoiceNumber(order.id);
  const paid = (order.payment_status ?? "completed") === "completed";
  doc.setTitle(`GeoTerra Press ${paid ? "receipt" : "invoice"} ${inv}`);
  doc.setAuthor("GeoTerra Press");
  doc.setCreator("geoterrapress.com");
  doc.setCreationDate(new Date(order.created_at));

  let page: PDFPage = doc.addPage([PAGE_W, PAGE_H]);
  let y = PAGE_H - M;

  const text = (p: PDFPage, s: string, x: number, yy: number, font: PDFFont, size: number, color = INK) =>
    p.drawText(safe(font, s), { x, y: yy, size, font, color });
  const right = (p: PDFPage, s: string, xr: number, yy: number, font: PDFFont, size: number, color = INK) => {
    const t = safe(font, s);
    p.drawText(t, { x: xr - font.widthOfTextAtSize(t, size), y: yy, size, font, color });
  };
  const rule = (p: PDFPage, yy: number, thickness = 0.8, color = LINE) =>
    p.drawLine({ start: { x: M, y: yy }, end: { x: PAGE_W - M, y: yy }, thickness, color });

  // ── Header ───────────────────────────────────────────
  const markScale = 34 / 32;
  for (const d of MARK_PATHS) {
    page.drawSvgPath(d, { x: M, y: y, scale: markScale, borderColor: INK, borderWidth: 1.6 * markScale, borderLineCap: 1 });
  }
  text(page, "GeoTerra Press", M + 46, y - 17, serif, 20);
  text(page, `geoterrapress.com  ·  WhatsApp +${WHATSAPP_NUMBER.slice(0, 3)} ${WHATSAPP_NUMBER.slice(3, 6)} ${WHATSAPP_NUMBER.slice(6)}`, M + 46, y - 32, sans, 8.5, MUTED);

  right(page, paid ? "Receipt" : "Invoice", PAGE_W - M, y - 20, serif, 28);
  right(page, inv, PAGE_W - M, y - 36, sans, 9.5, MUTED);

  y -= 62;
  rule(page, y);

  // ── Billed to / Date / Status ───────────────────────
  y -= 26;
  const col = (PAGE_W - 2 * M) / 3;
  text(page, "Billed to", M, y, sans, 8.5, MUTED);
  text(page, "Date", M + col, y, sans, 8.5, MUTED);
  text(page, "Status", M + 2 * col, y, sans, 8.5, MUTED);
  y -= 16;
  text(page, order.customer_name ?? "", M, y, sans, 10.5);
  text(page, invoiceDate(order.created_at), M + col, y, sans, 10.5);
  const chip = paid ? "PAID" : "NOT PAID";
  const chipW = sansBold.widthOfTextAtSize(chip, 8) + 18;
  page.drawRectangle({ x: M + 2 * col, y: y - 5, width: chipW, height: 17, color: paid ? OK_BG : WARN_BG });
  text(page, chip, M + 2 * col + 9, y, sansBold, 8, paid ? OK_INK : WARN_INK);
  y -= 14;
  if (order.customer_email) text(page, order.customer_email, M, y, sans, 9.5, MUTED);

  // ── Items ────────────────────────────────────────────
  y -= 34;
  const xFormat = M + 300;
  text(page, "Item", M, y, sans, 8.5, MUTED);
  text(page, "Format", xFormat, y, sans, 8.5, MUTED);
  right(page, "Amount", PAGE_W - M, y, sans, 8.5, MUTED);
  y -= 9;
  rule(page, y, 1.4, INK);

  for (const item of order.items) {
    const lines = wrap(sans, safe(sans, item.title), 10.5, xFormat - M - 16);
    const rowH = 14 * lines.length + 16;
    if (y - rowH < M + 140) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      y = PAGE_H - M;
    }
    let ly = y - 20;
    for (const l of lines) {
      text(page, l, M, ly, sans, 10.5);
      ly -= 14;
    }
    text(page, item.format === "hardcopy" ? "Printed copy" : "PDF ebook", xFormat, y - 20, sans, 10, MUTED);
    right(page, formatPrice(item.price), PAGE_W - M, y - 20, sans, 10.5);
    y -= rowH;
    rule(page, y);
  }

  // ── Total ────────────────────────────────────────────
  y -= 30;
  text(page, paid ? "Total paid" : "Total due", M, y, sansBold, 11);
  right(page, formatPrice(order.total), PAGE_W - M, y - 2, serif, 22);

  // ── Payment and delivery ────────────────────────────
  y -= 44;
  rule(page, y);
  y -= 22;
  text(page, "Payment", M, y, sansBold, 9.5);
  const payLines = [
    paid
      ? `Paid${order.payment_method ? ` with ${order.payment_method}` : ""} through PesaPal, in Ugandan shillings.`
      : "Awaiting payment through PesaPal.",
    ...(order.pesapal_transaction_id ? [`Payment reference: ${order.pesapal_transaction_id}`] : []),
  ];
  let py = y - 15;
  for (const l of payLines) {
    for (const w of wrap(sans, safe(sans, l), 9.5, col * 1.5 - 12)) {
      text(page, w, M, py, sans, 9.5, MUTED);
      py -= 13;
    }
  }

  if (order.shipping_address) {
    const dx = M + col * 1.6;
    text(page, "Delivery", dx, y, sansBold, 9.5);
    let dy = y - 15;
    for (const w of wrap(sans, safe(sans, `${order.shipping_address}${order.shipping_city ? `, ${order.shipping_city}` : ""}`), 9.5, PAGE_W - M - dx)) {
      text(page, w, dx, dy, sans, 9.5, MUTED);
      dy -= 13;
    }
  }

  // ── Footer ───────────────────────────────────────────
  const last = doc.getPages()[doc.getPageCount() - 1];
  last.drawLine({ start: { x: M, y: M + 40 }, end: { x: PAGE_W - M, y: M + 40 }, thickness: 0.8, color: LINE });
  last.drawText("Thank you for buying from GeoTerra Press.", { x: M, y: M + 20, size: 11, font: serif, color: ACCENT });
  last.drawText(safe(sans, `Issued electronically for order ${inv}. Questions: WhatsApp +${WHATSAPP_NUMBER} and quote ${inv}.`), {
    x: M,
    y: M + 4,
    size: 8,
    font: sans,
    color: MUTED,
  });

  return doc.save();
}

export function invoiceFilename(orderId: string) {
  return `GeoTerra-Press-${invoiceNumber(orderId)}.pdf`;
}
