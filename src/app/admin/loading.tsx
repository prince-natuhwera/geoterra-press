export default function AdminLoading() {
  return (
    <div className="space-y-3">
      <div className="mb-6 h-6 w-32 animate-pulse rounded bg-slate-100" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="skylight-card h-14 animate-pulse p-4" />
      ))}
    </div>
  );
}
