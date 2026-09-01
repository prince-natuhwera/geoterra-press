import Link from "next/link";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:py-32">
      <span className="eyebrow justify-center">
        <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#0ea5e9]" />
        404
      </span>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
        This page has wandered off the <span className="gradient-text">map</span>
      </h1>
      <p className="mt-4 max-w-md text-[#64748b]">
        The page you&apos;re looking for doesn&apos;t exist, or may have moved. Try the shop, or
        head back home.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary h-12 px-6">
          Back home
        </Link>
        <Link href="/shop" className="btn-secondary h-12 px-6">
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
