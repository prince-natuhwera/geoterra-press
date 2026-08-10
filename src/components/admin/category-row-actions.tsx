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
        {error && <span className="text-xs text-red-600">{error}</span>}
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
          className="btn-secondary h-9 px-3 text-xs"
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
          className="btn-secondary h-9 px-3 text-xs"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <button type="button" onClick={() => setEditing(true)} className="btn-secondary h-9 px-3 text-xs">
        Rename
      </button>

      {confirming ? (
        <>
          <span className="text-xs text-[#64748b]">Delete permanently?</span>
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await deleteCategory(id);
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
          onClick={() => setConfirming(true)}
          className="h-9 rounded-lg px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      )}
    </div>
  );
}
