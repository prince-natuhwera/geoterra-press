"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toggleEbookActive, deleteEbook } from "@/lib/admin-actions";

export function EbookRowActions({ id, active }: { id: string; active: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="flex flex-col items-end gap-1.5">
      {error && <p className="max-w-[16rem] text-right text-xs text-[#a3361f]">{error}</p>}
      <div className="flex items-center justify-end gap-1.5">
        <Link href={`/admin/ebooks/${id}/edit`} className="btn-secondary h-9 px-4 text-[13px]">
          Edit
        </Link>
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
          className="btn-secondary h-9 px-4 text-[13px]"
        >
          {isPending ? "Saving…" : active ? "Hide" : "Show"}
        </button>

        {confirming ? (
          <>
            <span className="text-[13px] text-muted">Delete for good?</span>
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
              className="h-9 rounded-full bg-[#a3361f] px-4 text-[13px] font-medium text-white hover:bg-[#87301b] disabled:opacity-60"
            >
              {isPending ? "Deleting…" : "Yes, delete"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="btn-secondary h-9 px-4 text-[13px]"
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
            className="h-9 rounded-full px-3 text-[13px] font-medium text-[#a3361f] hover:bg-[#f7e4dc]"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
