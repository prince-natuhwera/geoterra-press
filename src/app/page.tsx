import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { EbookCard } from "@/components/ebook-card";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const supabase = await createClient();

  const [{ data: ebooks }, { data: categories }] = await Promise.all([
    supabase
      .from("ebooks")
      .select("id, title, author, price, cover_url, short_description")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("categories").select("id, name").order("name").limit(8),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      <section className="mb-16 text-center">
        <p className="eyebrow mx-auto mb-4 w-fit">GeoTerra Press</p>
        <h1 className="mx-auto max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
          Practical ebooks for the <span className="gradient-text">geospatial mind</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[#64748b]">
          A single-author library of GIS and geospatial-workflow guides — read a free sample,
          then unlock the full PDF instantly after a secure PesaPal payment.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/shop" className="btn-primary h-12 px-6">
            Browse the shop
          </Link>
          <Link href="/about" className="btn-secondary h-12 px-6">
            How it works
          </Link>
        </div>
      </section>

      <section className="mb-20">
        <div className="mb-8 text-center">
          <p className="eyebrow mx-auto mb-3 w-fit">How it works</p>
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            From browsing to reading, in three steps
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="skylight-card p-6">
            <div
              className="mb-3 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold text-white"
              style={{ background: "linear-gradient(135deg, #22d3ee, #0ea5e9)" }}
            >
              1
            </div>
            <p className="text-sm font-bold text-[#0f172a]">Preview for free</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Read a free sample chapter of any book before you decide — no account needed to
              browse or preview.
            </p>
          </div>
          <div className="skylight-card p-6">
            <div
              className="mb-3 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold text-white"
              style={{ background: "linear-gradient(135deg, #0ea5e9, #8b5cf6)" }}
            >
              2
            </div>
            <p className="text-sm font-bold text-[#0f172a]">Pay securely with PesaPal</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Checkout with mobile money or card in UGX. GeoTerra Press never sees or stores your
              payment details.
            </p>
          </div>
          <div className="skylight-card p-6">
            <div
              className="mb-3 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold text-white"
              style={{ background: "linear-gradient(135deg, #8b5cf6, #ec4899)" }}
            >
              3
            </div>
            <p className="text-sm font-bold text-[#0f172a]">Download instantly</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Your full PDF unlocks the moment payment clears — download it right away, and
              re-download anytime from your account.
            </p>
          </div>
        </div>
      </section>

      {categories && categories.length > 0 && (
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/shop?category=${c.id}`}
              className="btn-secondary h-9 px-4 text-sm"
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-xl font-bold">Latest releases</h2>
        <Link href="/shop" className="text-sm font-semibold text-[#0ea5e9] hover:underline">
          View all
        </Link>
      </div>

      {ebooks && ebooks.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {ebooks.map((ebook) => (
            <EbookCard key={ebook.id} ebook={ebook} />
          ))}
        </div>
      ) : (
        <p className="text-center text-[#94a3b8]">No ebooks published yet — check back soon.</p>
      )}

      <section className="mt-20 grid gap-10 sm:grid-cols-2 sm:items-center">
        <div>
          <p className="eyebrow mb-3 w-fit">Why GeoTerra Press</p>
          <h2 className="text-2xl font-extrabold sm:text-3xl">
            Practical knowledge, <span className="gradient-text">written by someone who does the work</span>
          </h2>
          <p className="mt-4 text-[#64748b]">
            Every title on this shelf is written or rights-held by GeoTerra Press directly —
            field-tested GIS and geospatial workflows, not resold or scraped content. No fluff,
            no filler chapters — just what you need to get unstuck and get productive.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">Own it, always</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Every purchase lives in your account — re-download any book, any time, no expiry.
            </p>
          </div>
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">Read before you buy</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              A free sample chapter on every title, so you know exactly what you&apos;re paying
              for.
            </p>
          </div>
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">Built for East Africa</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Pay by mobile money or card in UGX — no foreign card required.
            </p>
          </div>
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">Instant digital delivery</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              No waiting — your PDF is ready the second payment clears. Select titles are also
              available as a printed hardcopy edition, shipped after checkout.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-20">
        <div className="mb-8 text-center">
          <p className="eyebrow mx-auto mb-3 w-fit">FAQ</p>
          <h2 className="text-2xl font-extrabold sm:text-3xl">Good to know</h2>
        </div>
        <div className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">Do I need an account to buy?</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Yes — it&apos;s how we make sure you can always re-download a book you&apos;ve
              already bought, even months later.
            </p>
          </div>
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">What format are the books in?</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Every book is a PDF, readable on your phone, tablet, or computer. Select titles are
              also available as a printed hardcopy, shipped separately from the digital copy.
            </p>
          </div>
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">Is my payment secure?</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Payments are processed entirely by PesaPal — GeoTerra Press never sees your card or
              mobile money details.
            </p>
          </div>
          <div className="skylight-card p-5">
            <p className="text-sm font-bold text-[#0f172a]">Can I try before I buy?</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Yes — every book has a free sample chapter you can read before checking out.
            </p>
          </div>
        </div>
      </section>

      <section className="skylight-card mt-20 flex flex-col items-center gap-4 p-10 text-center">
        <h2 className="text-2xl font-extrabold sm:text-3xl">
          Ready to build your geospatial library?
        </h2>
        <p className="max-w-md text-[#64748b]">
          Browse the full catalog, preview any title for free, and get your first PDF in
          minutes.
        </p>
        <Link href="/shop" className="btn-primary h-12 px-8">
          Browse the shop
        </Link>
      </section>
    </div>
  );
}
