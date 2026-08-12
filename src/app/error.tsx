"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-extrabold">Something went wrong</h1>
      <p className="mt-2 text-sm text-[#64748b]">
        We hit an unexpected error loading this page. Please try again.
      </p>
      <button type="button" onClick={reset} className="btn-primary mt-6 h-11 px-6">
        Try again
      </button>
    </div>
  );
}
