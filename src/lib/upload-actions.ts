"use server";

import { requireAdmin } from "@/lib/require-admin";

/**
 * Files go straight from the admin's browser to Supabase Storage through a
 * one-time signed upload URL. They never pass through a Vercel function,
 * whose request body is capped at 4.5 MB (too small for an ebook PDF).
 */

export type UploadKind = "cover" | "preview" | "full";

const RULES: Record<UploadKind, { bucket: string; types: string[]; maxMb: number; label: string }> = {
  cover: { bucket: "covers", types: ["image/jpeg", "image/png", "image/webp"], maxMb: 10, label: "a JPG, PNG or WebP image" },
  preview: { bucket: "previews", types: ["application/pdf"], maxMb: 50, label: "a PDF" },
  full: { bucket: "ebooks-full", types: ["application/pdf"], maxMb: 50, label: "a PDF" },
};

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export async function prepareUpload(kind: UploadKind, contentType: string, size: number) {
  const { supabase } = await requireAdmin();
  const rule = RULES[kind];
  if (!rule) return { error: "Unknown file slot." };
  if (!rule.types.includes(contentType)) return { error: `This slot takes ${rule.label}.` };
  if (size > rule.maxMb * 1024 * 1024) {
    return { error: `That file is over ${rule.maxMb} MB. Compress it and try again.` };
  }

  const path = `${crypto.randomUUID()}.${EXT[contentType]}`;
  // Created with the admin's own session: storage RLS only lets admins insert.
  const { data, error } = await supabase.storage.from(rule.bucket).createSignedUploadUrl(path);
  if (error || !data) return { error: `Could not start the upload: ${error?.message ?? "unknown error"}` };

  return { error: null, path: data.path, signedUrl: data.signedUrl };
}
