export default function OrderLoading() {
  return (
    <div className="wrap pb-24 pt-10 lg:pt-14" aria-busy="true">
      <div className="h-5 w-64 animate-pulse rounded bg-surface" />
      <div className="mt-8 h-10 w-80 max-w-full animate-pulse rounded-lg bg-surface" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded bg-surface" />
      <div className="admin-card mt-8 max-w-3xl">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="line-item">
            <div className="h-[66px] w-11 animate-pulse rounded-[3px] bg-surface" />
            <div className="h-4 flex-1 animate-pulse rounded bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
