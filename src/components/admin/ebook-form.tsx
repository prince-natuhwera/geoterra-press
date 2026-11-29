"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { createEbook, updateEbook } from "@/lib/admin-actions";
import { FileDrop } from "@/components/admin/file-drop";
import { BookCover } from "@/components/book-cover";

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
  coverUrl?: string | null;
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
  const [title, setTitle] = useState(defaults?.title ?? "");
  const [author, setAuthor] = useState(defaults?.author ?? "Prince Natuhwera");
  const [categoryId, setCategoryId] = useState(defaults?.categoryId ?? "");
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const uploading = Object.values(busy).some(Boolean);
  const setSlotBusy = (slot: string) => (b: boolean) => setBusy((prev) => ({ ...prev, [slot]: b }));
  const categoryName = categories.find((c) => c.id === categoryId)?.name ?? null;

  return (
    <form action={formAction} className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
      {defaults?.id && <input type="hidden" name="id" defaultValue={defaults.id} />}

      {/* ── Left: what the book is ─────────────────────── */}
      <div className="min-w-0 space-y-6">
        {state?.error && (
          <p className="rounded-xl border border-[#d39a86] bg-[#fbf1ec] px-4 py-3 text-sm text-[#a3361f]" role="alert">
            {state.error}
          </p>
        )}

        <Section title="The book" description="How it appears in the shop.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Title" htmlFor="title" className="sm:col-span-2">
              <input id="title" name="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" />
            </Field>
            <Field label="Subtitle" htmlFor="subtitle" hint="Optional. Shown in italics under the title." className="sm:col-span-2">
              <input id="subtitle" name="subtitle" defaultValue={defaults?.subtitle ?? ""} className="input-field" />
            </Field>
            <Field label="Author" htmlFor="author">
              <input id="author" name="author" value={author} onChange={(e) => setAuthor(e.target.value)} className="input-field" />
            </Field>
            <Field label="Subject" htmlFor="categoryId">
              {!addingCategory ? (
                <div className="flex gap-2">
                  <select
                    id="categoryId"
                    name="categoryId"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">No subject</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => setAddingCategory(true)} className="btn-secondary h-12 shrink-0 px-4 text-[13px]">
                    New
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input id="categoryId" name="newCategory" placeholder="New subject name" autoFocus className="input-field" />
                  <button type="button" onClick={() => setAddingCategory(false)} className="btn-secondary h-12 shrink-0 px-4 text-[13px]">
                    Cancel
                  </button>
                </div>
              )}
            </Field>
          </div>
        </Section>

        <Section title="Description" description="The short line sells it on the shop page; the full text sits on the book page.">
          <div className="space-y-5">
            <Field label="Short description" htmlFor="shortDescription" hint="One or two sentences.">
              <textarea id="shortDescription" name="shortDescription" rows={2} defaultValue={defaults?.shortDescription ?? ""} className="input-field" />
            </Field>
            <Field label="Full description" htmlFor="longDescription">
              <textarea id="longDescription" name="longDescription" rows={6} defaultValue={defaults?.longDescription ?? ""} className="input-field" />
            </Field>
            <Field label="Chapters" htmlFor="contents" hint="One chapter per line. Shown as the contents list on the book page.">
              <textarea
                id="contents"
                name="contents"
                rows={7}
                defaultValue={(defaults?.contents ?? []).join("\n")}
                className="input-field font-mono text-[14px]"
              />
            </Field>
          </div>
        </Section>
      </div>

      {/* ── Right: files, price, publishing ─────────────── */}
      <div className="min-w-0 space-y-6 xl:sticky xl:top-24 xl:self-start">
        <Section title="Files" description="Each file uploads as soon as you choose it." id="files">
          <div className="space-y-5">
            <FileDrop
              kind="full"
              name="fullPath"
              label="Full ebook PDF"
              hint="What buyers download. PDF, up to 50 MB."
              accept="application/pdf"
              currentLabel={defaults?.hasFull ? "Full PDF attached" : null}
              required
              onBusyChange={setSlotBusy("full")}
            />
            <FileDrop
              kind="preview"
              name="previewPath"
              label="Free sample PDF"
              hint="A chapter or two anyone can read. PDF, up to 50 MB."
              accept="application/pdf"
              currentLabel={defaults?.hasPreview ? "Sample attached" : null}
              onBusyChange={setSlotBusy("preview")}
            />
            <FileDrop
                kind="cover"
                name="coverPath"
                label="Cover image"
                hint="JPG or PNG. Without one, the drawn cover shown here is used."
                accept="image/jpeg,image/png,image/webp"
                currentLabel={defaults?.coverUrl ? "Cover attached" : null}
                currentImage={defaults?.coverUrl}
                fallbackThumb={<BookCover title={title || "Untitled"} author={author} category={categoryName} sizes="44px" />}
                onBusyChange={setSlotBusy("cover")}
              />
          </div>
        </Section>

        <Section title="Price">
          <div className="space-y-4">
            <Field label="Ebook price (UGX)" htmlFor="price">
              <input id="price" name="price" type="number" min={0} step="500" required defaultValue={defaults?.price} className="input-field tabular-nums" />
            </Field>
            <label className="flex items-center justify-between gap-4 rounded-xl bg-surface/70 px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-ink">Printed copy</span>
                <span className="block text-[13px] text-muted">Sold alongside the ebook, posted by you</span>
              </span>
              <span className="switch">
                <input
                  type="checkbox"
                  name="hardcopyAvailable"
                  checked={hardcopyAvailable}
                  onChange={(e) => setHardcopyAvailable(e.target.checked)}
                />
                <span />
              </span>
            </label>
            {hardcopyAvailable && (
              <Field label="Printed copy price (UGX)" htmlFor="hardcopyPrice">
                <input
                  id="hardcopyPrice"
                  name="hardcopyPrice"
                  type="number"
                  min={0}
                  step="500"
                  required
                  defaultValue={defaults?.hardcopyPrice ?? undefined}
                  className="input-field tabular-nums"
                />
              </Field>
            )}
          </div>
        </Section>

        <div className="admin-card p-6">
          <label className="flex items-center justify-between gap-4">
            <span>
              <span className="block text-sm font-medium text-ink">Published</span>
              <span className="block text-[13px] text-muted">Shown in the shop. Needs the full PDF.</span>
            </span>
            <span className="switch">
              <input type="checkbox" name="active" defaultChecked={defaults?.active ?? false} />
              <span />
            </span>
          </label>
          <SaveButton uploading={uploading} mode={mode} />
          <Link href="/admin/ebooks" className="mt-3 block text-center text-sm text-muted hover:text-ink">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}

function SaveButton({ uploading, mode }: { uploading: boolean; mode: "create" | "edit" }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || uploading} className="btn-primary mt-5 h-12 w-full text-base">
      {uploading ? "Waiting for uploads…" : pending ? "Saving…" : mode === "create" ? "Add the book" : "Save changes"}
    </button>
  );
}

function Section({
  title,
  description,
  id,
  children,
}: {
  title: string;
  description?: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="admin-card scroll-mt-24 p-6">
      <h2 className="text-[1.35rem]">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
      </label>
      {children}
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}
