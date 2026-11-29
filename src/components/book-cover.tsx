import Image from "next/image";

type Palette = { bg: string; ink: string; line: string; muted: string };

// One cover colour per subject, all drawn from the earth palette.
const PALETTES: Record<string, Palette> = {
  "Technical guides": { bg: "#34412f", ink: "#f1ebdf", line: "#a9b58f", muted: "#c9cdb6" },
  "Career guides": { bg: "#6e4128", ink: "#f6ede1", line: "#d9a47c", muted: "#e6c6a8" },
  "Concepts and practice": { bg: "#2a2622", ink: "#f3ecdf", line: "#a07c62", muted: "#c9bba9" },
  "Field notes": { bg: "#8a4524", ink: "#fcf2e6", line: "#e9a982", muted: "#f6d3ba" },
  Foundations: { bg: "#e4d9c6", ink: "#2a2622", line: "#a3825f", muted: "#665e55" },
};

const FALLBACKS: Palette[] = [
  { bg: "#3b4a52", ink: "#eef0ea", line: "#9fb2b5", muted: "#c3cdcc" },
  { bg: "#5b4a2e", ink: "#f5eddc", line: "#c9ac72", muted: "#ddcca7" },
];

function paletteFor(category: string | null | undefined, title: string): Palette {
  if (category && PALETTES[category]) return PALETTES[category];
  const i = [...title].reduce((a, c) => a + c.charCodeAt(0), 0) % FALLBACKS.length;
  return FALLBACKS[i];
}

export type BookCoverProps = {
  title: string;
  author?: string | null;
  category?: string | null;
  coverUrl?: string | null;
  /** sizes attribute for an uploaded cover image */
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/**
 * A book shown as an object: the uploaded cover when there is one, otherwise
 * a typeset cover drawn from the title (original artwork, generated here).
 */
export function BookCover({
  title,
  author,
  category,
  coverUrl,
  sizes = "(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw",
  priority,
  className = "",
}: BookCoverProps) {
  if (coverUrl) {
    return (
      <div className={`book bg-surface ${className}`}>
        <Image
          src={coverUrl}
          alt={`Cover of ${title}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  const p = paletteFor(category, title);
  // The linework is a cached SVG file, not inline paths: see app/art/contours.svg.
  const art = `/art/contours.svg?t=${encodeURIComponent(title)}&c=${p.line.slice(1)}`;

  return (
    <div
      className={`book ${className}`}
      style={{ background: p.bg, color: p.ink, containerType: "inline-size" }}
      role="img"
      aria-label={`Cover of ${title}${author ? ` by ${author}` : ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a small cached SVG; next/image adds nothing here */}
      <img
        src={art}
        alt=""
        aria-hidden="true"
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ opacity: 0.42 }}
      />

      <div
        className="relative z-[1] flex h-full flex-col justify-between"
        style={{ padding: "9cqw 8cqw 8cqw 13cqw" }}
        aria-hidden="true"
      >
        <p style={{ fontSize: "4.2cqw", color: p.muted, letterSpacing: "0.02em", lineHeight: 1.2 }}>
          {category ?? "GeoTerra Press"}
        </p>
        <div>
          <p
            className="font-display"
            style={{
              fontSize: title.length > 42 ? "8.4cqw" : title.length > 26 ? "10cqw" : "12cqw",
              lineHeight: 1.04,
              letterSpacing: "-0.015em",
              textWrap: "balance",
            }}
          >
            {title}
          </p>
          <div style={{ marginTop: "6cqw", height: "1px", width: "18cqw", background: p.ink, opacity: 0.6 }} />
          <div className="flex items-end justify-between" style={{ marginTop: "5cqw", gap: "4cqw" }}>
            <p style={{ fontSize: "4.6cqw", lineHeight: 1.2 }}>{author ?? ""}</p>
            <p className="font-display italic" style={{ fontSize: "4.4cqw", whiteSpace: "nowrap" }}>
              GeoTerra
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
