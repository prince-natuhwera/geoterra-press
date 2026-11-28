"use client";

import { useActionState, useState } from "react";
import { createEbook, updateEbook } from "@/lib/admin-actions";
import { SubmitButton } from "@/components/submit-button";

type Category = { id: string; name: string };

type EbookDefaults = {
  id?: string;
  title?: string;
  author?: string | null;
  categoryId?: string | null;
  shortDescription?: string | null;
  longDescription?: string | null;
  subtitle?: string | null;
  contents?: string[];
  price?: number;
  active?: boolean;
  hasCover?: boolean;
  hasPreview?: boolean;
  hasFull?: boolean;
  hardcopyAvailable?: boolean;
  hardcopyPrice?: number | null;
};

export function EbookForm({
  mode,
  categories,
  defaults,
}: {
  mode: "create" | "edit";
  categories: Category[];
  defaults?: EbookDefaults;
}) {
  const action = mode === "create" ? createEbook : updateEbook;
  const [state, formAction] = useActionState(action, null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [hardcopyAvailable, setHardcopyAvailable] = useState(defaults?.hardcopyAvailable ?? false);

  return (
    <form action={formAction} className="skylight-card space-y-5 p-6">
      {defaults?.id && <input type="hidden" name="id" defaultValue={defaults.id} />}

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{state.error}</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            defaultValue={defaults?.title}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="author">
            Author
          </label>
          <input
            id="author"
            name="author"
            defaultValue={defaults?.author ?? ""}
            className="input-field"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body">Category</label>
          {!addingCategory ? (
            <div className="flex gap-2">
              <select
                name="categoryId"
                defaultValue={defaults?.categoryId ?? ""}
                className="input-field"
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setAddingCategory(true)}
                className="btn-secondary h-12 whitespace-nowrap px-4 text-sm"
              >
                + Add new
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                name="newCategory"
                placeholder="New category name"
                autoFocus
                className="input-field"
              />
              <button
                type="button"
                onClick={() => setAddingCategory(false)}
                className="btn-secondary h-12 whitespace-nowrap px-4 text-sm"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="price">
            Price (UGX)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            step="1"
            required
            defaultValue={defaults?.price}
            className="input-field"
          />
        </div>
      </div>

      <div className="rounded-xl bg-surface p-4">
        <label className="flex items-center gap-2 text-sm font-medium text-body">
          <input
            type="checkbox"
            name="hardcopyAvailable"
            checked={hardcopyAvailable}
            onChange={(e) => setHardcopyAvailable(e.target.checked)}
            className="h-4 w-4"
          />
          Hardcopy edition available
        </label>
        {hardcopyAvailable && (
          <div className="mt-3 max-w-xs">
            <label
              className="mb-1.5 block text-sm font-medium text-body"
              htmlFor="hardcopyPrice"
            >
              Hardcopy price (UGX)
            </label>
            <input
              id="hardcopyPrice"
              name="hardcopyPrice"
              type="number"
              min={0}
              step="1"
              required={hardcopyAvailable}
              defaultValue={defaults?.hardcopyPrice ?? undefined}
              className="input-field"
            />
          </div>
        )}
      </div>

      <div>
        <label
          className="mb-1.5 block text-sm font-medium text-body"
          htmlFor="shortDescription"
        >
          Short description (shown on listing cards)
        </label>
        <textarea
          id="shortDescription"
          name="shortDescription"
          rows={2}
          defaultValue={defaults?.shortDescription ?? ""}
          className="input-field"
        />
      </div>

      <div>
        <label
          className="mb-1.5 block text-sm font-medium text-body"
          htmlFor="longDescription"
        >
          Full description
        </label>
        <textarea
          id="longDescription"
          name="longDescription"
          rows={5}
          defaultValue={defaults?.longDescription ?? ""}
          className="input-field"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="subtitle">
            Subtitle
          </label>
          <input
            id="subtitle"
            name="subtitle"
            defaultValue={defaults?.subtitle ?? ""}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="contents">
            Chapters (one per line)
          </label>
          <textarea
            id="contents"
            name="contents"
            rows={4}
            defaultValue={(defaults?.contents ?? []).join("\n")}
            className="input-field"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="cover">
            Cover image
          </label>
          <div className="upload-field">
            <input id="cover" name="cover" type="file" accept="image/*" />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {defaults?.hasCover ? "Optional — replaces the current cover" : "Optional — PNG or JPG"}
          </p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="preview">
            Preview PDF
          </label>
          <div className="upload-field">
            <input
              id="preview"
              name="preview"
              type="file"
              accept="application/pdf"
              required={mode === "create"}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {defaults?.hasPreview
              ? "Optional — replaces the current sample"
              : "Required — the free sample chapter"}
          </p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-body" htmlFor="full">
            Full PDF
          </label>
          <div className="upload-field">
            <input
              id="full"
              name="full"
              type="file"
              accept="application/pdf"
              required={mode === "create"}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {defaults?.hasFull ? "Optional — replaces the current file" : "Required — the complete ebook"}
          </p>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-body">
        <input
          type="checkbox"
          name="active"
          defaultChecked={defaults?.active ?? true}
          className="h-4 w-4"
        />
        Published (visible in the shop)
      </label>

      <SubmitButton pendingText={mode === "create" ? "Creating…" : "Saving…"}>
        {mode === "create" ? "Create ebook" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
