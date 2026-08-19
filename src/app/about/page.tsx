export const metadata = {
  title: "About",
  description:
    "GeoTerra Press is a single-author library of GIS and geospatial-workflow ebooks — practical, field-tested guides with a free sample chapter on every title.",
  alternates: { canonical: "/about" },
};

const highlights = [
  {
    color: "#0ea5e9",
    label: "Single-author library",
    value: "Every title is written or rights-held by the store owner — nothing resold or redistributed.",
    icon: <BookIcon />,
  },
  {
    color: "#8b5cf6",
    label: "Free sample chapters",
    value: "Read a real portion of any book before you buy — no surprises.",
    icon: <SampleIcon />,
  },
  {
    color: "#10b981",
    label: "Instant digital delivery",
    value: "The full PDF unlocks on your account the moment payment clears.",
    icon: <BoltIcon />,
  },
  {
    color: "#f59e0b",
    label: "Secure payments",
    value: "Processed by PesaPal — mobile money and card, across Uganda and East Africa.",
    icon: <ShieldIcon />,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:py-20">
      <div className="mx-auto mb-14 max-w-2xl text-center">
        <span className="eyebrow justify-center">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#0ea5e9]" />
          ABOUT US
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#0ea5e9]" />
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Practical ebooks for the <span className="gradient-text">geospatial mind</span>
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#64748b]">
          A single-author digital bookstore focused on GIS, geospatial workflows, and practical
          learning guides for professionals and curious minds alike.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div className="space-y-4">
          {highlights.map((item) => (
            <div
              key={item.label}
              className="glass-panel flex items-start gap-4 p-5 transition hover:-translate-y-0.5"
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: `${item.color}12`,
                  border: `1px solid ${item.color}25`,
                  color: item.color,
                }}
              >
                {item.icon}
              </div>
              <div>
                <p className="text-sm font-bold text-[#0f172a]">{item.label}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-[#64748b]">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="skylight-card relative overflow-hidden p-8 sm:p-10">
          <div
            className="pointer-events-none absolute inset-x-8 top-0 h-0.5"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(14,165,233,0.6), rgba(139,92,246,0.35), transparent)",
            }}
          />
          <h2 className="mb-6 text-xl font-extrabold text-[#0f172a]">Our story</h2>
          <div className="space-y-4 text-sm leading-relaxed text-[#334155]">
            <p>
              GeoTerra Press is a single-author digital bookstore focused on GIS, geospatial
              workflows, and practical learning guides for professionals and curious minds alike.
              Every title listed here is written or rights-held by the store owner — nothing is
              resold or redistributed without permission.
            </p>
            <p>
              Every book comes with a free sample preview so you can read a portion before buying.
              Once you pay, the full PDF unlocks instantly on your account page — no waiting.
              Select titles are also available as a printed hardcopy edition, which we ship
              separately after your order is confirmed.
            </p>
            <p>
              Payments are processed securely through PesaPal, supporting mobile money and card
              payments across Uganda and East Africa.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function BookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17Z" />
      <path d="M4 19a2.5 2.5 0 0 1 2.5-2.5H20" />
    </svg>
  );
}

function SampleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M14 2v6h6" />
      <path d="M6 2h8l6 6v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
      <path d="M9 13h6M9 17h6" />
    </svg>
  );
}

function BoltIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 2 4 5v6c0 5 3.4 8.7 8 11 4.6-2.3 8-6 8-11V5l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
