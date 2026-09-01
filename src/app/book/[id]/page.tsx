import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { AddToCartButton } from "@/components/add-to-cart-button";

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
        "id, title, author, short_description, long_description, price, cover_url, preview_file_path, active, hardcopy_available, hardcopy_price, categories(name)",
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: ebook.title,
    ...(ebook.author && { author: { "@type": "Person", name: ebook.author } }),
    ...(ebook.short_description && { description: ebook.short_description }),
    ...(ebook.cover_url && { image: ebook.cover_url }),
    url: `${siteUrl}/book/${ebook.id}`,
    bookFormat: "https://schema.org/EBook",
    offers: {
      "@type": "Offer",
      price: ebook.price,
      priceCurrency: "UGX",
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/book/${ebook.id}`,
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-[#94a3b8]">
        <Link href="/" className="hover:text-[#0ea5e9]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#0ea5e9]">
          Shop
        </Link>
        <span>/</span>
        <span className="text-[#64748b]">{ebook.title}</span>
      </nav>

      <div className="grid gap-10 sm:grid-cols-[280px_1fr]">
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-slate-100">
          {ebook.cover_url ? (
            <Image
              src={ebook.cover_url}
              alt={ebook.title}
              fill
              sizes="280px"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#94a3b8]">
              No cover
            </div>
          )}
        </div>

        <div>
          {ebook.categories?.name && <p className="eyebrow mb-3 w-fit">{ebook.categories.name}</p>}
          <h1 className="text-3xl font-extrabold">{ebook.title}</h1>
          {ebook.author && <p className="mt-1 text-[#64748b]">by {ebook.author}</p>}

          <p className="mt-6 text-2xl font-extrabold">{formatPrice(ebook.price)}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <AddToCartButton
              ebookId={ebook.id}
              title={ebook.title}
              price={ebook.price}
              coverUrl={ebook.cover_url}
              alreadyOwned={alreadyOwned}
            />
            {previewUrl && (
              <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary h-12 px-6">
                Read preview
              </a>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-semibold text-[#64748b]">
            <span className="flex items-center gap-1.5">
              <TrustIcon /> Instant download
            </span>
            <span className="flex items-center gap-1.5">
              <TrustIcon /> Secured by PesaPal
            </span>
            <span className="flex items-center gap-1.5">
              <TrustIcon /> Yours to keep, always
            </span>
          </div>

          {ebook.hardcopy_available && ebook.hardcopy_price != null && (
            <div className="glass-panel mt-6 flex flex-wrap items-center gap-3 p-4">
              <div className="flex-1">
                <p className="text-sm font-semibold text-[#0f172a]">
                  Also available as a printed hardcopy
                </p>
                <p className="text-sm text-[#64748b]">{formatPrice(ebook.hardcopy_price)}</p>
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

          {ebook.short_description && (
            <p className="mt-6 text-[#334155]">{ebook.short_description}</p>
          )}
          {ebook.long_description && (
            <p className="mt-4 whitespace-pre-line text-sm text-[#64748b]">
              {ebook.long_description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function TrustIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#0ea5e9"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
