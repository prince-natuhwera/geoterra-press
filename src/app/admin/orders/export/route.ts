import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/require-admin";

function csvCell(value: string) {
  // Prefix values that a spreadsheet would interpret as a formula (customer
  // name/email/phone are attacker-controlled input from checkout) so opening
  // the export in Excel/Sheets can't execute injected formulas or DDE payloads.
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const { supabase } = await requireAdmin();
  const payment = request.nextUrl.searchParams.get("payment");

  let query = supabase
    .from("orders")
    .select(
      "id, customer_name, customer_email, customer_phone, total, payment_status, status, shipping_status, created_at",
    )
    .order("created_at", { ascending: false });

  if (payment && payment !== "all") {
    query = query.eq("payment_status", payment);
  }

  const { data: orders, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const header = [
    "Order ID",
    "Customer name",
    "Customer email",
    "Customer phone",
    "Total",
    "Payment status",
    "Order status",
    "Shipping status",
    "Placed at",
  ];

  const rows = (orders ?? []).map((o) =>
    [
      o.id,
      o.customer_name ?? "",
      o.customer_email ?? "",
      o.customer_phone ?? "",
      String(o.total),
      o.payment_status,
      o.status,
      o.shipping_status,
      o.created_at,
    ]
      .map(csvCell)
      .join(","),
  );

  const csv = [header.map(csvCell).join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
