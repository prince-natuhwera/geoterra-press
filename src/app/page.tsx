import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { createPublicClient } from "@/lib/supabase/public";
import { EbookCard } from "@/components/ebook-card";
import { Reveal } from "@/components/reveal";
import { ContourDivider, ContourWatermark } from "@/components/contour-divider";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const supabase = createPublicClient();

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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
      <section className="hero-photo mb-20 flex min-h-[560px] items-center px-6 py-20 sm:min-h-[620px] sm:px-14">
        <Image
          src="/hero-terrain.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="z-0 object-cover"
        />
        <div className="hero-photo-content mx-auto max-w-2xl text-center">
          <p className="eyebrow mx-auto mb-5 w-fit text-[#67e8f9]!">GeoTerra Press</p>
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-white! sm:text-6xl md:text-[68px]">
            Practical ebooks for the <span className="gradient-text">geospatial mind</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-white/80 sm:text-lg">
            A single-author library of GIS and geospatial-workflow guides — read a free sample,
            then unlock the full PDF instantly after a secure PesaPal payment.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-primary h-12 px-6">
              Browse the shop
            </Link>
            <Link
              href="/about"
              className="btn-secondary h-12 px-6 border-white/25! bg-white/10! text-white! hover:bg-white/15!"
            >
              How it works
            </Link>
          </div>
          <div className="mx-auto mt-10 flex max-w-xl flex-wrap items-center justify-center gap-x-7 gap-y-2.5 text-xs font-semibold text-white/70">
            <span className="flex items-center gap-1.5">
              <CheckIcon /> Instant PDF delivery
            </span>
            <span className="flex items-center gap-1.5">
              <CheckIcon /> Secured by PesaPal
            </span>
            <span className="flex items-center gap-1.5">
              <CheckIcon /> Free sample on every title
            </span>
          </div>
        </div>
      </section>

      <Reveal>
        <section className="mb-20">
          <div className="mb-8 text-center">
            <p className="eyebrow mx-auto mb-3 w-fit">How it works</p>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              From browsing to reading, in three steps
            </h2>
          </div>
          <div className="mx-auto grid max-w-4xl gap-x-6 gap-y-8 sm:grid-cols-3">
            <ContourDivider className="col-span-3 hidden -mb-2 sm:block" />
            {[
              { n: 1, grad: "#22d3ee, #0ea5e9", title: "Preview for free", body: "Read a free sample chapter of any book before you decide — no account needed to browse or preview." },
              { n: 2, grad: "#0ea5e9, #8b5cf6", title: "Pay securely with PesaPal", body: "Checkout with mobile money or card in UGX. GeoTerra Press never sees or stores your payment details." },
              { n: 3, grad: "#8b5cf6, #ec4899", title: "Download instantly", body: "Your full PDF unlocks the moment payment clears — download it right away, and re-download anytime from your account." },
            ].map((step) => (
              <div key={step.n} className="text-center sm:text-left">
                <div
                  className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold text-white sm:mx-0"
                  style={{ background: `linear-gradient(135deg, ${step.grad})` }}
                >
                  {step.n}
                </div>
                <p className="text-sm font-bold text-[#0f172a]">{step.title}</p>
                <p className="mt-1.5 text-sm text-[#64748b]">{step.body}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {categories && categories.length > 0 && (
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?category=${c.id}`} className="pill">
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <Reveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3 w-fit">Fresh off the press</p>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Latest releases</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-[#0ea5e9] hover:underline">
            View all →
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
      </Reveal>

      <Reveal>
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
        <div>
          <div className="editorial-row">
            <p className="text-sm font-bold text-[#0f172a]">Own it, always</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Every purchase lives in your account — re-download any book, any time, no expiry.
            </p>
          </div>
          <div className="editorial-row">
            <p className="text-sm font-bold text-[#0f172a]">Read before you buy</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              A free sample chapter on every title, so you know exactly what you&apos;re paying
              for.
            </p>
          </div>
          <div className="editorial-row">
            <p className="text-sm font-bold text-[#0f172a]">Built for East Africa</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Pay by mobile money or card in UGX — no foreign card required.
            </p>
          </div>
          <div className="editorial-row">
            <p className="text-sm font-bold text-[#0f172a]">Instant digital delivery</p>
            <p className="mt-1.5 text-sm text-[#64748b]">
              No waiting — your PDF is ready the second payment clears. Select titles are also
              available as a printed hardcopy edition, shipped after checkout.
            </p>
          </div>
        </div>
      </section>
      </Reveal>

      <Reveal>
      <section className="mt-20">
        <div className="mb-8 text-center">
          <p className="eyebrow mx-auto mb-3 w-fit">FAQ</p>
          <h2 className="text-2xl font-extrabold sm:text-3xl">Good to know</h2>
        </div>
        <div className="mx-auto max-w-2xl">
          <details className="accordion-item" open>
            <summary>
              Do I need an account to buy?
              <PlusIcon />
            </summary>
            <p className="text-sm text-[#64748b]">
              Yes — it&apos;s how we make sure you can always re-download a book you&apos;ve
              already bought, even months later.
            </p>
          </details>
          <details className="accordion-item">
            <summary>
              What format are the books in?
              <PlusIcon />
            </summary>
            <p className="text-sm text-[#64748b]">
              Every book is a PDF, readable on your phone, tablet, or computer. Select titles are
              also available as a printed hardcopy, shipped separately from the digital copy.
            </p>
          </details>
          <details className="accordion-item">
            <summary>
              Is my payment secure?
              <PlusIcon />
            </summary>
            <p className="text-sm text-[#64748b]">
              Payments are processed entirely by PesaPal — GeoTerra Press never sees your card or
              mobile money details.
            </p>
          </details>
          <details className="accordion-item">
            <summary>
              Can I try before I buy?
              <PlusIcon />
            </summary>
            <p className="text-sm text-[#64748b]">
              Yes — every book has a free sample chapter you can read before checking out.
            </p>
          </details>
        </div>
      </section>
      </Reveal>

      <Reveal>
      <section className="cta-band relative mt-20 flex flex-col items-center gap-4 p-10 text-center sm:p-16">
        <ContourWatermark className="inset-0 h-full w-full" />
        <h2 className="relative text-2xl font-extrabold text-white! sm:text-3xl">
          Ready to build your geospatial library?
        </h2>
        <p className="relative max-w-md text-white/70">
          Browse the full catalog, preview any title for free, and get your first PDF in
          minutes.
        </p>
        <Link href="/shop" className="btn-primary relative h-12 px-8">
          Browse the shop
        </Link>
      </section>
      </Reveal>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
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

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="accordion-icon"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
