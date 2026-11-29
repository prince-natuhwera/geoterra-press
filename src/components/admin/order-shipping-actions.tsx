"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderShipping } from "@/lib/admin-actions";

const NEXT_STATUS: Record<string, "shipped" | "delivered" | null> = {
  pending: "shipped",
  shipped: "delivered",
  delivered: null,
};

const LABEL: Record<string, string> = {
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
};

export function OrderShippingActions({
  orderId,
  shippingStatus,
}: {
  orderId: string;
  shippingStatus: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const next = NEXT_STATUS[shippingStatus];
  if (!next) return null;

  return (
    <div className="flex flex-col items-start gap-1.5">
      {error && <p className="text-xs text-[#a3361f]">{error}</p>}
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const result = await updateOrderShipping(orderId, next);
            if (result?.error) {
              setError(result.error);
              return;
            }
            setError(null);
            router.refresh();
          })
        }
        className="btn-secondary h-9 px-3 text-xs"
      >
        {isPending ? "Saving…" : LABEL[next]}
      </button>
    </div>
  );
}
