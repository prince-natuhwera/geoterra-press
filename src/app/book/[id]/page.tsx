import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { BookCover } from "@/components/book-cover";
import { EbookCard } from "@/components/ebook-card";
import { whatsappUrl } from "@/lib/whatsapp";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: ebook } = await supabase
    .from("ebooks")
    .select("title, author, short_description")
    .eq("id", id)
    .eq("active", true)
    .single();
  if (!ebook) return {};
  const description = ebook.short_description ?? undefined;
  return {
    title: ebook.title,
    description,
    alternates: { canonical: `/book/${id}` },
    openGraph: {
      type: "book",
      title: ebook.title,
      description,
      url: `/book/${id}`,
      ...(ebook.author && { authors: [ebook.author] }),
    },
    twitter: {
      card: "summary_large_image",
      title: ebook.title,
      description,
    },
  };
}

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: ebook }, { data: { user } }] = await Promise.all([
    supabase
      .from("ebooks")
      .select(
        "id, title, subtitle, author, short_description, long_description, contents, price, cover_url, preview_file_path, full_file_path, active, hardcopy_available, hardcopy_price, category_id, categories(name)",
      )
      .eq("id", id)
      .eq("active", true)
      .single(),
    supabase.auth.getUser(),
  ]);

  if (!ebook) notFound();

  let alreadyOwned = false;
  if (user) {
    const { data: entitlement } = await supabase
      .from("entitlements")
      .select("id")
      .eq("user_id", user.id)
      .eq("ebook_id", ebook.id)
      .maybeSingle();
    alreadyOwned = !!entitlement;
  }

  const previewUrl = ebook.preview_file_path
    ? supabase.storage.from("previews").getPublicUrl(ebook.preview_file_path).data.publicUrl
    : null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const pageUrl = `${siteUrl}/book/${ebook.id}`;
  // Book + Product: Google reads the Book details and can show the price and
  // availability as a product snippet in search results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Book", "Product"],
    name: ebook.title,
    ...(ebook.subtitle && { alternativeHeadline: ebook.subtitle }),
    ...(ebook.author && { author: { "@type": "Person", name: ebook.author } }),
    ...(ebook.short_description && { description: ebook.short_description }),
    // The uploaded cover, else the generated share image (always a real image).
    image: ebook.cover_url ?? `${pageUrl}/opengraph-image`,
    url: pageUrl,
    inLanguage: "en",
    bookFormat: "https://schema.org/EBook",
    ...(ebook.categories?.name && { genre: ebook.categories.name, category: ebook.categories.name }),
    publisher: { "@type": "Organization", name: "GeoTerra Press", url: siteUrl },
    brand: { "@type": "Brand", name: "GeoTerra Press" },
    offers: {
      "@type": "Offer",
      price: ebook.price,
      priceCurrency: "UGX",
      availability: ebook.full_file_path ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      url: pageUrl,
      seller: { "@type": "Organization", name: "GeoTerra Press" },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${siteUrl}/shop` },
      { "@type": "ListItem", position: 3, name: ebook.title, item: `${siteUrl}/book/${ebook.id}` },
    ],
  };

  const { data: related } = ebook.category_id
    ? await supabase
        .from("ebooks")
        .select("id, title, author, price, cover_url, hardcopy_available, full_file_path, categories(name)")
        .eq("active", true)
        .eq("category_id", ebook.category_id)
        .neq("id", ebook.id)
        .order("created_at", { ascending: false })
        .limit(4)
    : { data: null };

  const category = ebook.categories?.name ?? null;
  // A book can be listed before its PDF is uploaded; it is only sold once it is.
  const available = !!ebook.full_file_path;
  const chapters = ebook.contents ?? [];

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="wrap pb-24 pt-10 lg:pt-14">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/shop" className="link text-muted!">
                Books
              </Link>
            </li>
            {category && ebook.category_id && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href={`/shop?category=${ebook.category_id}`} className="link text-muted!">
                    {category}
                  </Link>
                </li>
              </>
            )}
          </ol>
        </nav>

        <div className="mt-10 grid gap-14 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <div className="mx-auto w-[64%] max-w-[360px] sm:w-[46%] lg:sticky lg:top-28 lg:mx-0 lg:w-[86%] lg:max-w-none">
              <BookCover
                title={ebook.title}
                author={ebook.author}
                category={category}
                coverUrl={ebook.cover_url}
                sizes="(min-width: 1024px) 34vw, 60vw"
                priority
                className="enter-book"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <h1 className="display-lg">{ebook.title}</h1>
            {ebook.subtitle && (
              <p className="mt-4 font-display text-[1.35rem] italic leading-snug text-body">
                {ebook.subtitle}
              </p>
            )}
            {ebook.author && <p className="mt-5 text-muted">By {ebook.author}</p>}

            <dl className="mt-8 grid grid-cols-3 border-y border-line py-5 text-sm">
              <div>
                <dt className="text-muted">Format</dt>
                <dd className="mt-1 font-medium text-ink">PDF ebook</dd>
              </div>
              <div>
                <dt className="text-muted">Chapters</dt>
                <dd className="mt-1 font-medium text-ink">{chapters.length || "See sample"}</dd>
              </div>
              <div>
                <dt className="text-muted">Language</dt>
                <dd className="mt-1 font-medium text-ink">English</dd>
              </div>
            </dl>

            <div className="buy-box mt-8">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                <p className="font-display text-[2.25rem] leading-none text-ink">
                  {formatPrice(ebook.price)}
                </p>
                <p className="text-sm text-muted">One-off payment, no subscription</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {available ? (
                  <AddToCartButton
                    ebookId={ebook.id}
                    title={ebook.title}
                    price={ebook.price}
                    coverUrl={ebook.cover_url}
                    alreadyOwned={alreadyOwned}
                    className="min-w-[12rem]"
                  />
                ) : (
                  <ComingSoon title={ebook.title} />
                )}
                {previewUrl && (
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary h-12 px-6"
                  >
                    Read the free sample
                  </a>
                )}
              </div>
              <ul className="check-list mt-6 grid gap-2.5 border-t border-line pt-5 text-[14px] text-body sm:grid-cols-2">
                {[
                  "Pay with mobile money or card",
                  "Download as soon as payment clears",
                  "Kept in your library to download again",
                  "Prices in Ugandan shillings, via PesaPal",
                ].map((t) => (
                  <li key={t}>
                    <CheckIcon />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {ebook.hardcopy_available && ebook.hardcopy_price != null && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-md border border-line bg-surface/70 p-5">
                <div>
                  <p className="font-medium text-ink">Printed copy</p>
                  <p className="text-sm text-muted">{formatPrice(ebook.hardcopy_price)}, shipped after checkout</p>
                </div>
                <AddToCartButton
                  ebookId={ebook.id}
                  title={ebook.title}
                  price={ebook.hardcopy_price}
                  coverUrl={ebook.cover_url}
                  format="hardcopy"
                />
              </div>
            )}

            {(ebook.short_description || ebook.long_description) && (
              <div className="mt-12">
                <h2 className="text-[1.75rem]">About this book</h2>
                {ebook.short_description && <p className="lead mt-4">{ebook.short_description}</p>}
                {ebook.long_description && (
                  <p className="mt-4 whitespace-pre-line text-body">{ebook.long_description}</p>
                )}
              </div>
            )}

            {chapters.length > 0 && (
              <div className="mt-12">
                <h2 className="text-[1.75rem]">Contents</h2>
                <ol className="mt-5 border-b border-line">
                  {chapters.map((c, i) => (
                    <li key={i} className="grid grid-cols-[3rem_1fr] border-t border-line py-3.5">
                      <span className="font-display text-lg text-accent">{i + 1}</span>
                      <span className="text-ink">{c}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="buy-bar" aria-label="Buy this book">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-[13px] text-muted">{ebook.title}</p>
            <p className="font-display text-[1.35rem] leading-tight text-ink">{formatPrice(ebook.price)}</p>
          </div>
          {available ? (
            <AddToCartButton
              ebookId={ebook.id}
              title={ebook.title}
              price={ebook.price}
              coverUrl={ebook.cover_url}
              alreadyOwned={alreadyOwned}
              className="shrink-0 px-5!"
            />
          ) : (
            <span className="shrink-0 text-sm font-medium text-muted">Coming soon</span>
          )}
        </div>
      </div>

      {related && related.length > 0 && (
        <section className="border-t border-line bg-surface/60 py-20">
          <div className="wrap">
            <h2 className="display-lg">More {category ? category.toLowerCase() : "books"}</h2>
            <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4 lg:gap-x-6">
              {related.map((b) => (
                <EbookCard key={b.id} ebook={{ ...b, available: !!b.full_file_path }} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex h-12 items-center rounded-full border border-line-strong bg-surface px-6 text-[15px] font-medium text-body">
        Coming soon
      </span>
      <a
        href={whatsappUrl(`Hello GeoTerra Press, please tell me when "${title}" is available.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="link-accent text-[15px]"
      >
        Ask to be told when it is out
      </a>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}
