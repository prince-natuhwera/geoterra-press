import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { EbookCard } from "@/components/ebook-card";
import { SUBJECT_LINES } from "@/lib/subjects";

type ShopParams = { category?: string | string[]; q?: string | string[]; sort?: string | string[] };

// A repeated query key (?q=a&q=b) arrives as an array: keep the first value.
function one(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) || undefined;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ShopParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const category = one(sp.category);
  const q = one(sp.q);

  if (q) {
    return {
      title: `Search results for "${q}"`,
      robots: { index: false, follow: true },
    };
  }

  if (category) {
    const supabase = await createClient();
    const { data: cat } = await supabase
      .from("categories")
      .select("name")
      .eq("id", category)
      .maybeSingle();
    if (cat?.name) {
      return {
        title: `${cat.name} ebooks`,
        description: `Browse ${cat.name} ebooks from GeoTerra Press.`,
        alternates: { canonical: `/shop?category=${category}` },
      };
    }
  }

  return {
    title: "Shop",
    description:
      "Browse the full GeoTerra Press catalog of GIS and geospatial-workflow ebooks. PDF download once payment clears.",
    alternates: { canonical: "/shop" },
  };
}

const SORTS = {
  new: { label: "Newest", column: "created_at", ascending: false },
  price: { label: "Lowest price", column: "price", ascending: true },
  title: { label: "A to Z", column: "title", ascending: true },
} as const;
type SortKey = keyof typeof SORTS;

function shopHref(params: { category?: string; q?: string; sort?: string }) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.q) sp.set("q", params.q);
  if (params.sort && params.sort !== "new") sp.set("sort", params.sort);
  const qs = sp.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopParams>;
}) {
  const sp = await searchParams;
  const category = one(sp.category);
  const q = one(sp.q);
  const sortParam = one(sp.sort);
  // Own keys only: "constructor" or "toString" would pass a plain `in` check.
  const sort: SortKey = sortParam && Object.hasOwn(SORTS, sortParam) ? (sortParam as SortKey) : "new";
  const supabase = await createClient();

  const { data: categories } = await supabase.from("categories").select("id, name").order("name");

  let query = supabase
    .from("ebooks")
    .select(
      "id, title, subtitle, author, price, cover_url, short_description, hardcopy_available, full_file_path, preview_file_path, categories(name)",
    )
    .eq("active", true)
    .order(SORTS[sort].column, { ascending: SORTS[sort].ascending });

  if (category) query = query.eq("category_id", category);
  if (q) {
    // Postgrest's .or() filter syntax uses "," and "()" as delimiters — strip
    // them from the user's search term so it can't break out of the filter.
    const term = q.replace(/[,()]/g, "").trim();
    if (term) {
      query = query.or(
        [
          `title.ilike.%${term}%`,
          `subtitle.ilike.%${term}%`,
          `author.ilike.%${term}%`,
          `short_description.ilike.%${term}%`,
          `long_description.ilike.%${term}%`,
        ].join(","),
      );
    }
  }

  const { data: rows } = await query;
  // Only booleans leave the server: storage paths stay out of the page.
  const ebooks = (rows ?? []).map(({ full_file_path, preview_file_path, ...b }) => ({
    ...b,
    available: !!full_file_path,
    hasSample: !!preview_file_path,
  }));
  const anySample = ebooks.some((b) => b.hasSample);

  const resultCount = ebooks?.length ?? 0;
  const activeCategory = categories?.find((c) => c.id === category);
  const heading = activeCategory?.name ?? "All books";
  const subline = activeCategory
    ? SUBJECT_LINES[activeCategory.name]
    : anySample
      ? "Practical GIS and geospatial ebooks. Look for a free sample on each book page."
      : "Practical GIS and geospatial ebooks, written from fieldwork in Uganda. PDF download once payment clears.";

  return (
    <div className="wrap pb-28 pt-12 lg:pt-16">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
        <div className="lg:col-span-7">
          <h1 className="display-lg">{heading}</h1>
          {subline && <p className="mt-4 max-w-xl text-[17px] text-body">{subline}</p>}
        </div>

        <form className="flex gap-2 lg:col-span-5" action="/shop" role="search">
          {category && <input type="hidden" name="category" value={category} />}
          {sort !== "new" && <input type="hidden" name="sort" value={sort} />}
          <label htmlFor="shop-search" className="sr-only">
            Search books
          </label>
          <input
            id="shop-search"
            name="q"
            type="search"
            defaultValue={q ?? ""}
            placeholder="Title, topic or tool"
            className="input-field"
          />
          <button type="submit" className="btn-secondary h-12 shrink-0 px-5">
            Search
          </button>
        </form>
      </div>

      {categories && categories.length > 0 && (
        <nav aria-label="Subjects" className="-mx-6 mt-10 overflow-x-auto px-6 sm:mx-0 sm:px-0">
          <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            <Link
              href={shopHref({ q, sort })}
              className={`pill ${!category ? "pill-active" : ""}`}
              aria-current={!category ? "page" : undefined}
            >
              All subjects
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={shopHref({ category: c.id, q, sort })}
                className={`pill ${category === c.id ? "pill-active" : ""}`}
                aria-current={category === c.id ? "page" : undefined}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </nav>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-3">
        <p className="text-sm text-muted" aria-live="polite">
          {resultCount} {resultCount === 1 ? "book" : "books"}
          {q ? (
            <>
              {" "}for “{q}” ·{" "}
              <Link href={shopHref({ category, sort })} className="link-accent">
                clear search
              </Link>
            </>
          ) : null}
        </p>
        <nav aria-label="Sort books" className="segmented">
          {(Object.keys(SORTS) as SortKey[]).map((k) => (
            <Link key={k} href={shopHref({ category, q, sort: k })} aria-current={sort === k ? "true" : undefined}>
              {SORTS[k].label}
            </Link>
          ))}
        </nav>
      </div>

      {ebooks.length > 0 ? (
        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-14 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {ebooks.map((ebook, i) => (
            <EbookCard key={ebook.id} ebook={ebook} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-16 max-w-md">
          <h2 className="text-3xl">No books match that search</h2>
          <p className="mt-3 text-muted">
            Try a broader word, such as a tool (QGIS, Leaflet) or a topic (drones, careers).
          </p>
          <Link href="/shop" className="btn-secondary mt-6 h-12 px-6">
            See all books
          </Link>
        </div>
      )}
    </div>
  );
}
