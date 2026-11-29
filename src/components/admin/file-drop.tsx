"use client";

import { useEffect, useId, useRef, useState } from "react";
import { prepareUpload, type UploadKind } from "@/lib/upload-actions";

type State =
  | { status: "idle" }
  | { status: "uploading"; name: string; progress: number }
  | { status: "done"; name: string; size: number; previewUrl?: string }
  | { status: "error"; message: string };

// Some systems report no type for a file; fall back to its extension.
const TYPE_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
function fileType(file: File) {
  return file.type || TYPE_BY_EXT[file.name.split(".").pop()?.toLowerCase() ?? ""] || "";
}

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * One file slot (cover, sample or full PDF). The file uploads the moment it is
 * chosen or dropped, straight to storage, and the stored path lands in a hidden
 * input named `name` for the form to save.
 */
export function FileDrop({
  kind,
  name,
  label,
  hint,
  accept,
  currentLabel,
  currentImage,
  required,
  fallbackThumb,
  onBusyChange,
}: {
  kind: UploadKind;
  name: string;
  label: string;
  hint: string;
  accept: string;
  /** shown when the book already has a file here */
  currentLabel?: string | null;
  currentImage?: string | null;
  required?: boolean;
  /** shown in place of the icon when there is no image yet */
  fallbackThumb?: React.ReactNode;
  onBusyChange?: (busy: boolean) => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ status: "idle" });
  const [path, setPath] = useState("");
  const [dragging, setDragging] = useState(false);

  // Free the in-memory cover preview when it is replaced or the form closes.
  const previewUrl = state.status === "done" ? state.previewUrl : undefined;
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function upload(file: File) {
    setPath("");
    setState({ status: "uploading", name: file.name, progress: 0 });
    onBusyChange?.(true);
    try {
      const type = fileType(file);
      const ticket = await prepareUpload(kind, type, file.size);
      if (ticket.error || !ticket.signedUrl || !ticket.path) throw new Error(ticket.error ?? "Upload failed.");

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", ticket.signedUrl!);
        xhr.setRequestHeader("x-upsert", "false");
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            setState({ status: "uploading", name: file.name, progress: Math.round((e.loaded / e.total) * 100) });
          }
        };
        xhr.onload = () =>
          xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Storage refused the file (${xhr.status}).`));
        xhr.onerror = () => reject(new Error("The connection dropped during the upload."));
        const body = new FormData();
        body.append("cacheControl", "3600");
        body.append("", type && type !== file.type ? new File([file], file.name, { type }) : file);
        xhr.send(body);
      });

      setPath(ticket.path);
      setState({
        status: "done",
        name: file.name,
        size: file.size,
        previewUrl: kind === "cover" ? URL.createObjectURL(file) : undefined,
      });
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      onBusyChange?.(false);
    }
  }

  function onFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) void upload(file);
  }

  const has = state.status === "done" || !!currentLabel;
  const thumb = state.status === "done" ? state.previewUrl : currentImage;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
          {required && !has && <span className="ml-1 text-accent">*</span>}
        </label>
        <FileStatus has={has} optional={!required} />
      </div>

      <div
        className="drop-zone"
        data-dragging={dragging || undefined}
        data-state={state.status}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFiles(e.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => onFiles(e.target.files)}
        />
        <input type="hidden" name={name} value={path} />

        <div className="flex items-center gap-4">
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" className="h-16 w-11 shrink-0 rounded-[3px] object-cover shadow-sm" />
          ) : fallbackThumb ? (
            <span className="w-11 shrink-0" aria-hidden="true">
              {fallbackThumb}
            </span>
          ) : (
            <span className="drop-icon" aria-hidden="true">
              {kind === "cover" ? <ImageIcon /> : <PdfIcon />}
            </span>
          )}

          <div className="min-w-0 flex-1">
            {state.status === "uploading" ? (
              <>
                <p className="truncate text-sm text-ink">{state.name}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={state.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Uploading ${label}`}>
                  <div className="h-full rounded-full bg-accent transition-[width] duration-200" style={{ width: `${state.progress}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">Uploading… {state.progress}%</p>
              </>
            ) : state.status === "done" ? (
              <>
                <p className="truncate text-sm font-medium text-ink">{state.name}</p>
                <p className="text-xs text-[#1f6b3a]">Uploaded · {formatSize(state.size)} · saved when you press Save</p>
              </>
            ) : state.status === "error" ? (
              <>
                <p className="text-sm font-medium text-[#a3361f]">{state.message}</p>
                <p className="text-xs text-muted">Choose the file again to retry.</p>
              </>
            ) : currentLabel ? (
              <>
                <p className="truncate text-sm text-ink">{currentLabel}</p>
                <p className="text-xs text-muted">Drop a new file to replace it</p>
              </>
            ) : (
              <>
                <p className="text-sm text-ink">
                  <span className="font-medium">Drop it here</span> or press Choose
                </p>
                <p className="text-xs text-muted">{hint}</p>
              </>
            )}
          </div>

          {state.status !== "uploading" && (
            <button type="button" className="btn-secondary h-9 shrink-0 px-4 text-[13px]" onClick={() => inputRef.current?.click()}>
              {has ? "Replace" : "Choose"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FileStatus({ has, optional }: { has: boolean; optional?: boolean }) {
  if (has) return <span className="status-chip status-ok">Attached</span>;
  return optional ? (
    <span className="status-chip status-off">Optional</span>
  ) : (
    <span className="status-chip status-missing">Missing</span>
  );
}

function PdfIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m21 16-5-5-8 8" />
    </svg>
  );
}
