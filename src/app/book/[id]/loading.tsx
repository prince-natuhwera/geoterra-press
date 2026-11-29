export default function BookDetailLoading() {
  return (
    <div className="wrap pb-24 pt-10" aria-busy="true">
      <div className="h-4 w-48 animate-pulse rounded bg-surface" />
      <div className="mt-10 grid gap-14 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <div className="mx-auto aspect-[2/3] w-[64%] max-w-[360px] animate-pulse rounded-[3px] bg-surface sm:w-[46%] lg:mx-0 lg:w-[86%] lg:max-w-none" />
        </div>
        <div className="lg:col-span-7">
          <div className="h-12 w-3/4 animate-pulse rounded-lg bg-surface" />
          <div className="mt-5 h-5 w-1/2 animate-pulse rounded bg-surface" />
          <div className="mt-8 h-16 animate-pulse rounded bg-surface" />
          <div className="mt-8 h-52 animate-pulse rounded-[10px] bg-surface" />
        </div>
      </div>
    </div>
  );
}
