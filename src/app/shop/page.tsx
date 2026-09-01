import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { EbookCard } from "@/components/ebook-card";
import { Reveal } from "@/components/reveal";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}): Promise<Metadata> {
  const { category, q } = await searchParams;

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
      "Browse the full GeoTerra Press catalog of GIS and geospatial-workflow ebooks. Preview a free sample before you buy.",
    alternates: { canonical: "/shop" },
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const supabase = await createClient();

  const { data: categories } = await supabase.from("categories").select("id, name").order("name");

  let query = supabase
    .from("ebooks")
    .select("id, title, author, price, cover_url, short_description, hardcopy_available")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (category) query = query.eq("category_id", category);
  if (q) {
    // Postgrest's .or() filter syntax uses "," and "()" as delimiters — strip
    // them from the user's search term so it can't break out of the filter.
    const term = q.replace(/[,()]/g, "").trim();
    if (term) {
      query = query.or(
        `title.ilike.%${term}%,author.ilike.%${term}%,short_description.ilike.%${term}%`,
      );
    }
  }

  const { data: ebooks } = await query;

  const resultCount = ebooks?.length ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <p className="eyebrow mb-3 w-fit">Catalog</p>
      <h1 className="mb-8 text-3xl font-extrabold sm:text-4xl">
        <span className="gradient-text">Shop</span> the catalog
      </h1>

      <form className="mb-6 flex gap-2" action="/shop">
        {category && <input type="hidden" name="category" value={category} />}
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search by title, author, or description…"
          className="input-field"
        />
        <button type="submit" className="btn-secondary h-12 px-5 text-sm">
          Search
        </button>
      </form>

      {categories && categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <Link
            href={q ? `/shop?q=${encodeURIComponent(q)}` : "/shop"}
            className={`pill ${!category ? "pill-active" : ""}`}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/shop?category=${c.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`pill ${category === c.id ? "pill-active" : ""}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <p className="mb-6 text-sm text-[#94a3b8]">
        {resultCount} {resultCount === 1 ? "ebook" : "ebooks"} found
      </p>

      <Reveal>
        {ebooks && ebooks.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {ebooks.map((ebook) => (
              <EbookCard key={ebook.id} ebook={ebook} />
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-[#94a3b8]">No ebooks match your search.</p>
        )}
      </Reveal>
    </div>
  );
}
