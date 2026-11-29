export default function AccountLoading() {
  return (
    <div className="wrap pb-24 pt-10 lg:pt-14" aria-busy="true">
      <div className="h-4 w-40 animate-pulse rounded bg-surface" />
      <div className="mt-3 h-10 w-72 animate-pulse rounded-lg bg-surface" />
      <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="aspect-[2/3] animate-pulse rounded-[3px] bg-surface" />
        ))}
      </div>
    </div>
  );
}
