"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="skylight-card flex flex-col items-center p-10 text-center">
      <h2 className="text-lg font-bold">Something went wrong</h2>
      <p className="mt-2 text-sm text-[#64748b]">This admin panel hit an unexpected error.</p>
      <button type="button" onClick={reset} className="btn-primary mt-6 h-10 px-5 text-sm">
        Try again
      </button>
    </div>
  );
}
