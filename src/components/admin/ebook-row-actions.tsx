"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleEbookActive, deleteEbook } from "@/lib/admin-actions";

export function EbookRowActions({ id, active }: { id: string; active: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="flex flex-col items-end gap-1.5">
      {error && <p className="max-w-xs text-right text-xs text-red-600">{error}</p>}
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const result = await toggleEbookActive(id, !active);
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
          {isPending ? "Saving…" : active ? "Deactivate" : "Activate"}
        </button>

        {confirming ? (
          <>
            <span className="text-xs text-[#64748b]">Delete permanently?</span>
            <button
              type="button"
              disabled={isPending}
              onClick={() =>
                startTransition(async () => {
                  const result = await deleteEbook(id);
                  if (result?.error) {
                    setError(result.error);
                    setConfirming(false);
                    return;
                  }
                  setError(null);
                  router.refresh();
                })
              }
              className="h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {isPending ? "Deleting…" : "Yes, delete"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="btn-secondary h-9 px-3 text-xs"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setConfirming(true);
            }}
            className="h-9 rounded-lg px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
