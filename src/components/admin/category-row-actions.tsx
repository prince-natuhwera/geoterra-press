"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { renameCategory, deleteCategory } from "@/lib/category-actions";

export function CategoryRowActions({ id, name }: { id: string; name: string }) {
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  if (editing) {
    return (
      <div className="flex items-center justify-end gap-2">
        {error && <span className="text-xs text-[#a3361f]">{error}</span>}
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="input-field h-9 w-40 text-sm"
          autoFocus
        />
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const result = await renameCategory(id, value);
              if (result?.error) {
                setError(result.error);
                return;
              }
              setError(null);
              setEditing(false);
              router.refresh();
            })
          }
          className="btn-secondary h-9 px-4 text-[13px]"
        >
          {isPending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => {
            setValue(name);
            setError(null);
            setEditing(false);
          }}
          className="btn-secondary h-9 px-4 text-[13px]"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {error && <span className="text-xs text-[#a3361f]">{error}</span>}
      <button type="button" onClick={() => setEditing(true)} className="btn-secondary h-9 px-4 text-[13px]">
        Rename
      </button>

      {confirming ? (
        <>
          <span className="text-xs text-muted">Delete permanently?</span>
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                const result = await deleteCategory(id);
                if (result?.error) {
                  setError(result.error);
                  setConfirming(false);
                  return;
                }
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
          onClick={() => setConfirming(true)}
          className="h-9 rounded-full px-3 text-[13px] font-medium text-[#a3361f] hover:bg-[#f7e4dc]"
        >
          Delete
        </button>
      )}
    </div>
  );
}
