export default function OrderLoading() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="mb-6 h-8 w-56 animate-pulse rounded-lg bg-slate-100" />
      <div className="mb-6 h-12 animate-pulse rounded-lg bg-slate-100" />
      <div className="skylight-card divide-y divide-black/5 p-0">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse p-4" />
        ))}
      </div>
    </div>
  );
}
