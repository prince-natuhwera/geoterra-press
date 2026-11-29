import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PHOTOS } from "@/lib/photos";

export const metadata: Metadata = {
  title: "About",
  description:
    "GeoTerra Press publishes practical GIS and geospatial ebooks by Prince Natuhwera, delivered as PDF the moment payment clears.",
  alternates: { canonical: "/about" },
};

const FACTS = [
  {
    title: "Written and owned by one author",
    body: "Every title is written by Prince Natuhwera or held under his rights. Nothing here is resold or redistributed.",
  },
  {
    title: "See what is inside before you pay",
    body: "Every book page sets out what the book covers. Where a free sample is posted, you can read it without an account.",
  },
  {
    title: "PDF in your library after payment",
    body: "Once PesaPal confirms payment, the full PDF is in your account to download again whenever you need it.",
  },
  {
    title: "Printed copies of some titles",
    body: "Where a title is also printed, the book page shows the price. Printed copies are shipped after checkout.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="wrap grid gap-14 pb-24 pt-14 lg:grid-cols-12 lg:gap-6 lg:pt-20">
        <div className="lg:col-span-6">
          <h1 className="display-xl">An independent press for GIS books</h1>
          <p className="lead mt-6 max-w-xl">
            GeoTerra Press publishes practical guides on GIS, geospatial workflows and the careers
            built on them, written by Prince Natuhwera from his work in Uganda.
          </p>
          <div className="mt-8 max-w-xl space-y-4 text-body">
            <p>
              The books come out of real projects: land adjudication, field data collection, drone
              surveys and the reports that follow them. Each one sets out a workflow you can repeat,
              with the mistakes to avoid along the way.
            </p>
            <p>
              Payments run through PesaPal in Ugandan shillings, with mobile money and card, so
              readers across East Africa can buy without a foreign card.
            </p>
          </div>
          <Link href="/shop" className="btn-primary mt-9 h-12 px-6 text-base">
            Browse the books
          </Link>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="photo-frame aspect-[4/5]">
            <Image
              src={PHOTOS.farmland.src}
              alt={PHOTOS.farmland.alt}
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface/60 py-24">
        <div className="wrap">
          <h2 className="display-lg">How the press works</h2>
          <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.title} className="border-t border-ink pt-5">
                <h3 className="text-[1.45rem] leading-snug">{f.title}</h3>
                <p className="mt-3 text-[15px] text-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
