export default function AccountLoading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-8 h-8 w-48 animate-pulse rounded-lg bg-slate-100" />
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skylight-card h-20 animate-pulse p-4" />
        ))}
      </div>
    </div>
  );
}
