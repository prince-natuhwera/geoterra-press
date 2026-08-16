export const metadata = {
  title: "About",
  description:
    "GeoTerra Press is a single-author library of GIS and geospatial-workflow ebooks — practical, field-tested guides with a free sample chapter on every title.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-3xl font-extrabold">
        About <span className="gradient-text">GeoTerra Press</span>
      </h1>
      <div className="skylight-card space-y-4 p-6 text-sm leading-relaxed text-[#334155]">
        <p>
          GeoTerra Press is a single-author digital bookstore focused on GIS, geospatial
          workflows, and practical learning guides for professionals and curious minds alike.
          Every title listed here is written or rights-held by the store owner — nothing is
          resold or redistributed without permission.
        </p>
        <p>
          Every book comes with a free sample preview so you can read a portion before buying.
          Once you pay, the full PDF unlocks instantly on your account page — no waiting. Select
          titles are also available as a printed hardcopy edition, which we ship separately after
          your order is confirmed.
        </p>
        <p>
          Payments are processed securely through PesaPal, supporting mobile money and card
          payments across Uganda and East Africa.
        </p>
      </div>
    </div>
  );
}
