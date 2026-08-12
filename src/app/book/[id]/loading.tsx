export default function BookDetailLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-10 sm:grid-cols-[280px_1fr]">
        <div className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-100" />
        <div>
          <div className="mb-3 h-4 w-24 animate-pulse rounded bg-slate-100" />
          <div className="mb-2 h-8 w-3/4 animate-pulse rounded bg-slate-100" />
          <div className="mb-6 h-4 w-1/3 animate-pulse rounded bg-slate-100" />
          <div className="h-8 w-32 animate-pulse rounded bg-slate-100" />
          <div className="mt-6 h-12 w-40 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    </div>
  );
}
