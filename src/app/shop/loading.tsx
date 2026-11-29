export default function ShopLoading() {
  return (
    <div className="wrap pb-28 pt-12 lg:pt-16" aria-busy="true">
      <div className="h-10 w-56 animate-pulse rounded-lg bg-surface" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded bg-surface" />
      <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-14 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[2/3] animate-pulse rounded-[3px] bg-surface" />
            <div className="mt-5 h-5 w-3/4 animate-pulse rounded bg-surface" />
            <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
