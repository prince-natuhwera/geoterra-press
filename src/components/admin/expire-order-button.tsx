"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { expireOrder } from "@/lib/admin-actions";

export function ExpireOrderButton({ orderId }: { orderId: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="flex flex-col items-start gap-1.5">
      {error && <p className="text-xs text-[#a3361f]">{error}</p>}
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const result = await expireOrder(orderId);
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
        {isPending ? "Expiring…" : "Mark as expired"}
      </button>
    </div>
  );
}
