import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildInvoicePdf, invoiceFilename } from "@/lib/invoice-pdf";
import type { ReceiptOrder } from "@/lib/receipt";

// The same PDF receipt the buyer was emailed, generated on demand.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(`/order/${id}/invoice`)}`, request.url), 303);
  }

  // RLS returns only the buyer's own order (or any, for an admin).
  const { data: order } = /^[0-9a-f-]{36}$/i.test(id)
    ? await supabase.from("orders").select("*").eq("id", id).maybeSingle()
    : { data: null };
  if (!order) return new NextResponse("Order not found", { status: 404 });

  const pdf = await buildInvoicePdf({
    ...order,
    items: (order.items as ReceiptOrder["items"] | null) ?? [],
  });

  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoiceFilename(order.id)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
