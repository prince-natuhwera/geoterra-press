import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { createPublicClient } from "@/lib/supabase/public";
import { EbookCard } from "@/components/ebook-card";
import { BookCover } from "@/components/book-cover";
import { formatPrice } from "@/lib/format";
import { PHOTOS } from "@/lib/photos";
import { SUBJECT_LINES, SUBJECT_ORDER } from "@/lib/subjects";
import { contourPaths } from "@/lib/contours";
import { whatsappUrl } from "@/lib/whatsapp";
import { PointerSection, CountUp } from "@/components/motion";

const HERO_TERRAIN = contourPaths("GeoTerra Press hero terrain", {
  width: 800,
  height: 640,
  rings: 18,
  cx: 0.55,
  cy: 0.45,
  // Inline in the page (it animates), so kept light: 32 curve points per ring, whole pixels.
  steps: 32,
  precision: 0,
});

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

type HomeBook = {
  id: string;
  title: string;
  author: string | null;
  price: number;
  cover_url: string | null;
  hardcopy_available: boolean;
  created_at: string;
  categories: { id: string; name: string } | null;
  available: boolean;
  hasSample: boolean;
};

// Titles used in the hero fan and the closing panel, when they exist.
const HERO_TITLES = ["GIS from Zero", "Drone Mapping for GIS Analysts", "Field Notes from 70,000 Parcels"];
const STARTER_TITLE = "GIS from Zero";
const FIELD_TITLE = "Field Notes from 70,000 Parcels";

export default async function Home() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("ebooks")
    .select(
      "id, title, author, price, cover_url, hardcopy_available, created_at, full_file_path, preview_file_path, categories(id, name)",
    )
    .eq("active", true)
    .order("created_at", { ascending: false });

  // Only booleans leave the server: storage paths stay out of the page.
  const books: HomeBook[] = (data ?? []).map(({ full_file_path, preview_file_path, ...b }) => ({
    ...(b as Omit<HomeBook, "available" | "hasSample">),
    available: !!full_file_path,
    hasSample: !!preview_file_path,
  }));
  const anySample = books.some((b) => b.hasSample);
  const byTitle = new Map(books.map((b) => [b.title, b]));
  const heroBooks = HERO_TITLES.map((t) => byTitle.get(t)).filter(Boolean) as HomeBook[];
  const fan = heroBooks.length === 3 ? heroBooks : books.slice(0, 3);
  const latest = books.slice(0, 4);
  const starter = byTitle.get(STARTER_TITLE);
  const fieldBook = byTitle.get(FIELD_TITLE);
  const lowest = books.length ? Math.min(...books.map((b) => b.price)) : null;

  // Group by subject, in reading order, then any subject added later.
  const groups = new Map<string, { id: string; books: HomeBook[] }>();
  for (const b of books) {
    if (!b.categories) continue;
    const g = groups.get(b.categories.name) ?? { id: b.categories.id, books: [] };
    g.books.push(b);
    groups.set(b.categories.name, g);
  }
  const subjects = [
    ...SUBJECT_ORDER.filter((n) => groups.has(n)),
    ...[...groups.keys()].filter((n) => !SUBJECT_ORDER.includes(n)),
  ].map((name) => ({ name, ...groups.get(name)! }));

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <PointerSection className="relative overflow-hidden lg:min-h-[calc(100svh-69px)]">
        {/* a survey sheet behind the books: faint contours, right half only */}
        <svg
          viewBox="0 0 800 640"
          preserveAspectRatio="xMidYMid slice"
          className="hero-terrain pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[58%] [mask-image:linear-gradient(to_right,transparent,black_35%)] lg:block"
          aria-hidden="true"
        >
          <g className="terrain-drift" fill="none" stroke="var(--p-line-strong)" strokeWidth="0.8" opacity="0.4">
            {HERO_TERRAIN.map((d, i) => (
              <path key={i} d={d} pathLength={1} style={{ ["--i" as string]: i }} />
            ))}
          </g>
        </svg>

        <div className="wrap relative grid items-center gap-12 pb-16 pt-12 lg:min-h-[calc(100svh-69px)] lg:grid-cols-12 lg:gap-6 lg:py-16">
          <div className="lg:col-span-6">
            <p className="label enter" style={{ ["--d" as string]: "0ms" }}>
              {books.length > 0 ? `${books.length} titles` : "GeoTerra Press"} · PDF download
              {lowest != null ? ` · from ${formatPrice(lowest)}` : ""}
            </p>
            <h1 className="display-xl enter mt-5" style={{ ["--d" as string]: "80ms" }}>
              GIS and geospatial ebooks for working analysts
            </h1>
            <p className="lead enter mt-6 max-w-[34rem]" style={{ ["--d" as string]: "160ms" }}>
              Practical guides by Prince Natuhwera, from your first map to drone surveys and land
              administration. {anySample ? "Read a free sample, pay" : "Pay"} with mobile money or card, and
              download the PDF straight away.
            </p>
            <div className="enter mt-9 flex flex-wrap gap-3" style={{ ["--d" as string]: "240ms" }}>
              <Link href="/shop" className="btn-primary h-12 px-6 text-base">
                Browse the books
                <Arrow />
              </Link>
              <a href="#buying" className="btn-secondary h-12 px-6 text-base">
                See how buying works
              </a>
            </div>
            <ul
              className="enter mt-10 grid gap-3 border-t border-line pt-6 text-[14px] text-body sm:grid-cols-3 sm:gap-4"
              style={{ ["--d" as string]: "320ms" }}
            >
              {ASSURANCES.map((a) => (
                <li key={a.text} className="flex items-center gap-2.5">
                  <span className="text-accent">{a.icon}</span>
                  {a.sample && !anySample ? "One-off payment in UGX" : a.text}
                </li>
              ))}
            </ul>
          </div>

          {fan.length > 0 && (
            <div className="relative mx-auto w-full max-w-[560px] lg:col-span-6 lg:max-w-none" aria-label="Featured books">
              <div className="relative mx-auto aspect-[5/3] w-full max-w-[620px] lg:aspect-[5/4]">
                <div className="shelf" style={{ bottom: "calc(12% - 10px)" }} aria-hidden="true" />
                {fan.map((b, i) => {
                  const pos = [
                    { left: "2%", w: "29%", z: 1, d: "200ms" },
                    { left: "33%", w: "34%", z: 2, d: "320ms" },
                    { left: "69%", w: "29%", z: 1, d: "440ms" },
                  ][i];
                  return (
                    <Link
                      key={b.id}
                      href={`/book/${b.id}`}
                      className="book-hover enter-book absolute"
                      style={{
                        left: pos.left,
                        width: pos.w,
                        bottom: "12%",
                        zIndex: pos.z,
                        ["--d" as string]: pos.d,
                      }}
                      aria-label={b.title}
                    >
                      <div className="book-float" style={{ ["--fd" as string]: `${i * -2.1}s` }}>
                        <div className="book-parallax" style={{ ["--depth" as string]: [10, 18, 13][i] }}>
                          <BookCover
                            title={b.title}
                            author={b.author}
                            category={b.categories?.name}
                            coverUrl={b.cover_url}
                            sizes="(min-width: 1024px) 260px, 40vw"
                            priority
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </PointerSection>

      {/* ── New titles ───────────────────────────────────── */}
      {latest.length > 0 && (
        <section className="border-t border-line bg-surface/60 py-24 lg:py-28">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div data-reveal>
                <h2 className="display-lg">New GIS ebooks</h2>
                <p className="mt-4 max-w-xl text-muted">
                  {anySample
                    ? "Read a free sample where one is posted, then download the full PDF once you pay."
                    : "Each book page lists its chapters, so you know what you are getting before you pay."}
                </p>
              </div>
              <Link href="/shop" className="group inline-flex min-h-11 items-center gap-2 font-medium text-ink">
                <span className="link">See all {books.length} books</span>
                <Arrow />
              </Link>
            </div>
            <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4 lg:gap-x-6">
              {latest.map((b, i) => (
                <div key={b.id} data-reveal style={{ ["--i" as string]: i }}>
                  <EbookCard ebook={b} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Subjects ─────────────────────────────────────── */}
      {subjects.length > 0 && (
        <section className="py-24 lg:py-28">
          <div className="wrap">
            <h2 className="display-lg" data-reveal>Books by subject</h2>
            <p className="mt-4 max-w-xl text-muted">
              Start with the foundations or go straight to the workflow you need this week.
            </p>
            <ul className="mt-12 border-b border-line">
              {subjects.map((s) => (
                <li key={s.name} className="border-t border-line" data-reveal>
                  <Link
                    href={`/shop?category=${s.id}`}
                    className="group grid items-center gap-6 py-8 lg:grid-cols-12 lg:gap-6"
                  >
                    <div className="lg:col-span-5">
                      <h3 className="text-[1.5rem] leading-tight">
                        <span className="link">{s.name}</span>
                      </h3>
                      {SUBJECT_LINES[s.name] && (
                        <p className="mt-2 max-w-md text-[15px] text-muted">{SUBJECT_LINES[s.name]}</p>
                      )}
                      <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink">
                        {s.books.length === 1 ? "1 title" : `See all ${s.books.length} titles`}
                        <Arrow />
                      </p>
                    </div>
                    <div className="flex gap-3 lg:col-span-7 lg:justify-end lg:gap-4" aria-hidden="true">
                      {s.books.slice(0, 5).map((b, i) => (
                        <div
                          key={b.id}
                          className={`shelf-book w-[22%] max-w-[112px] shrink-0 sm:w-[88px] lg:w-[104px] ${i > 3 ? "hidden sm:block" : ""}`}
                          style={{ ["--i" as string]: i }}
                        >
                          <BookCover title={b.title} author={b.author} category={s.name} coverUrl={b.cover_url} sizes="112px" />
                        </div>
                      ))}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── Author / field ───────────────────────────────── */}
      <section className="bg-inv py-24 text-inv-muted lg:py-28">
        <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <h2 className="display-lg text-inv-ink!" data-reveal>Written by a GIS practitioner in Uganda</h2>
            <p className="mt-6 text-[17px] leading-relaxed">
              Prince Natuhwera writes from projects he has worked on, including a land adjudication
              programme covering 70,000 parcels. The books cover what that work needs day to day:
              clean data, field teams, coordinate systems, and maps that someone can act on.
            </p>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
              {[
                { n: 70000, l: "parcels in one adjudication programme" },
                { n: books.length, l: "practical ebooks" },
                { n: subjects.length, l: "subjects, from first map to consulting" },
              ].map((f) => (
                <div key={f.l} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-[13px] leading-snug">{f.l}</dt>
                  <dd className="font-display text-[2rem] leading-none text-inv-ink tabular-nums sm:text-[2.5rem]">
                    <CountUp value={f.n} />
                  </dd>
                </div>
              ))}
            </dl>
            <Link href="/about" className="group mt-10 inline-flex min-h-11 items-center gap-2 font-medium text-inv-ink">
              <span className="link">More about the press</span>
              <Arrow />
            </Link>
          </div>
          <div className="grid grid-cols-6 gap-6 lg:col-span-6 lg:col-start-7">
            <div className="photo-frame col-span-6 aspect-[3/2]" data-reveal>
              <Image
                src={PHOTOS.farmland.src}
                alt={PHOTOS.farmland.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="photo-frame col-span-6 aspect-[3/2] sm:col-span-3 sm:aspect-auto">
              <Image
                src={PHOTOS.drone.src}
                alt={PHOTOS.drone.alt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover"
              />
            </div>
            {fieldBook && (
              <Link
                href={`/book/${fieldBook.id}`}
                className="group col-span-6 flex gap-5 rounded-[10px] bg-inv-surface p-5 sm:col-span-3"
              >
                <div className="w-[42%] shrink-0">
                  <BookCover
                    title={fieldBook.title}
                    author={fieldBook.author}
                    category={fieldBook.categories?.name}
                    coverUrl={fieldBook.cover_url}
                    sizes="140px"
                  />
                </div>
                <div className="flex flex-col">
                  <p className="text-[13px]">From that programme</p>
                  <p className="mt-2 font-display text-[1.25rem] leading-tight text-inv-ink">
                    <span className="link">{fieldBook.title}</span>
                  </p>
                  <p className="mt-auto pt-4 text-[15px] font-medium text-inv-ink">{formatPrice(fieldBook.price)}</p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── How buying works ─────────────────────────────── */}
      <section id="buying" className="scroll-mt-20 py-24 lg:py-28">
        <div className="wrap">
          <h2 className="display-lg" data-reveal>How buying a book works</h2>
          <p className="mt-4 max-w-xl text-muted">
            Prices are in Ugandan shillings. Payment goes through PesaPal, so GeoTerra Press never
            sees your card or mobile money details.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Ways to pay">
            {["MTN Mobile Money", "Airtel Money", "Visa", "Mastercard"].map((m) => (
              <li key={m} className="rounded-full border border-line bg-[#fffdf9] px-3.5 py-1.5 text-[13px] font-medium text-ink">
                {m}
              </li>
            ))}
          </ul>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            {[
              anySample
                ? {
                    title: "Read a free sample",
                    body: "Book pages with a sample PDF let you read the opening first. No account needed.",
                  }
                : {
                    title: "Choose your book",
                    body: "Each book page lists its chapters and what it covers, so you know what you are buying.",
                  },
              {
                title: "Pay with mobile money or card",
                body: "Create an account, then check out through PesaPal in UGX.",
              },
              {
                title: "Download the full PDF",
                body: "The book appears in your library once payment clears. Download it again whenever you need to.",
              },
            ].map((step, i) => (
              <li key={step.title} className="border-t border-ink pt-6" data-reveal style={{ ["--i" as string]: i }}>
                <p className="font-display text-[2rem] leading-none text-accent">{i + 1}</p>
                <h3 className="mt-5 text-[1.5rem]">{step.title}</h3>
                <p className="mt-3 max-w-xs text-[15px] text-muted">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="mt-20 grid gap-10 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-5">
              <h3 className="text-[1.5rem]">Questions before you buy</h3>
              <p className="mt-3 max-w-sm text-[15px] text-muted">
                Something not covered here?{" "}
                <a
                  href={whatsappUrl("Hello GeoTerra Press, I have a question before I buy.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-accent"
                >
                  Message us on WhatsApp
                </a>{" "}
                and the author will answer.
              </p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              {FAQ.filter((f) => anySample || !f.sample).map((f, i) => (
                <details key={f.q} className="accordion-item" open={i === 0}>
                  <summary className="text-[17px]">
                    {f.q}
                    <PlusIcon />
                  </summary>
                  <p className="max-w-xl text-[15px]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Close ────────────────────────────────────────── */}
      {starter && (
        <section className="border-t border-line bg-surface py-24 lg:py-28">
          <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-6">
              <h2 className="display-lg" data-reveal>New to GIS? Start with GIS from Zero</h2>
              <p className="mt-5 max-w-lg text-[17px] text-body">
                Eight chapters on maps, data and spatial thinking, written for readers who have not
                opened GIS software yet. {formatPrice(starter.price)}.
              </p>
              <Link href={`/book/${starter.id}`} className="btn-primary mt-8 h-12 px-6 text-base">
                See GIS from Zero
                <Arrow />
              </Link>
            </div>
            <Link
              href={`/book/${starter.id}`}
              className="book-hover mx-auto w-[220px] lg:col-span-3 lg:col-start-9 lg:w-full"
              aria-label="GIS from Zero"
            >
              <BookCover
                title={starter.title}
                author={starter.author}
                category={starter.categories?.name}
                coverUrl={starter.cover_url}
                sizes="300px"
              />
            </Link>
          </div>
        </section>
      )}
    </>
  );
}

const ASSURANCES = [
  {
    text: "Free samples to read first",
    sample: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 6.5C10.2 5 7.6 4.5 4 4.8v13.4c3.6-.3 6.2.2 8 1.7 1.8-1.5 4.4-2 8-1.7V4.8c-3.6-.3-6.2.2-8 1.7Z" />
        <path d="M12 6.5v13.4" />
      </svg>
    ),
  },
  {
    text: "Mobile money or card",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
        <path d="M10.5 18.5h3" />
      </svg>
    ),
  },
  {
    text: "PDF in your library at once",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
        <path d="M5 19.5h14" />
      </svg>
    ),
  },
];

const FAQ = [
  {
    q: "Do I need an account to buy?",
    a: "Yes. Your account is where your books live, so you can download them again months later.",
  },
  {
    q: "What format are the books in?",
    a: "PDF, readable on a phone, tablet or computer. Some titles are also sold as a printed copy, shipped separately.",
  },
  {
    q: "Which payment methods can I use?",
    a: "Mobile money and cards, through PesaPal, in Ugandan shillings.",
  },
  {
    q: "Can I read part of a book first?",
    a: "Yes, where a book has a sample: its page links to a free PDF you can open without signing in.",
    sample: true,
  },
];

function Arrow() {
  return (
    <svg className="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg className="accordion-icon shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
