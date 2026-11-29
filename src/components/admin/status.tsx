// Small status labels shared by the admin pages.

export function PaymentChip({ status }: { status: string }) {
  const cls =
    status === "completed" ? "status-ok" : status === "pending" ? "status-warn" : status === "failed" || status === "cancelled" ? "status-missing" : "status-off";
  return <span className={`status-chip capitalize ${cls}`}>{status}</span>;
}

export function ShippingChip({ status }: { status: string }) {
  if (status === "not_applicable") return <span className="text-muted">—</span>;
  const cls = status === "delivered" ? "status-ok" : status === "shipped" ? "status-warn" : "status-off";
  return <span className={`status-chip capitalize ${cls}`}>{status}</span>;
}
