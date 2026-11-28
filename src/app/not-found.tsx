import Link from "next/link";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="wrap pb-32 pt-20 lg:pt-28">
      <p className="label">Error 404</p>
      <h1 className="display-xl mt-4 max-w-2xl">This page is not on the map</h1>
      <p className="lead mt-5 max-w-lg">
        The address may be mistyped, or the page has moved. The books are all on one page.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link href="/shop" className="btn-primary h-12 px-6">
          Browse the books
        </Link>
        <Link href="/" className="btn-secondary h-12 px-6">
          Go to the homepage
        </Link>
      </div>
    </div>
  );
}
