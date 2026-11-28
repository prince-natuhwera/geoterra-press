import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import { contourPaths } from "@/lib/contours";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: ebook } = await supabase
    .from("ebooks")
    .select("title, author, price, cover_url, categories(name)")
    .eq("id", id)
    .eq("active", true)
    .single();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: 64,
          gap: 56,
          background: "#f7f3ec",
        }}
      >
        {ebook?.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse (satori) requires a plain <img>, not next/image
          <img
            src={ebook.cover_url}
            alt=""
            width={340}
            height={453}
            style={{ borderRadius: 4, objectFit: "cover", boxShadow: "0 20px 50px rgba(42,38,34,0.35)" }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              width: 300,
              height: 450,
              borderRadius: 4,
              background: "#2a2622",
              boxShadow: "0 20px 50px rgba(42,38,34,0.35)",
            }}
          >
            <svg width="300" height="450" viewBox="0 0 300 450">
              {contourPaths(ebook?.title ?? "GeoTerra Press", { width: 300, height: 450, rings: 12 }).map((d, i) => (
                <path key={i} d={d} fill="none" stroke="#a07c62" strokeWidth="1.2" opacity="0.7" />
              ))}
            </svg>
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontSize: 24, color: "#665e55", marginBottom: 16 }}>
            GeoTerra Press
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 56,
              color: "#2a2622",
              letterSpacing: -1,
              lineHeight: 1.1,
            }}
          >
            {ebook?.title ?? "GeoTerra Press"}
          </div>
          {ebook?.author && (
            <div style={{ display: "flex", marginTop: 20, fontSize: 30, color: "#665e55" }}>
              by {ebook.author}
            </div>
          )}
          {ebook?.price != null && (
            <div style={{ display: "flex", marginTop: 32, fontSize: 40, color: "#7a4a2c" }}>
              {formatPrice(ebook.price)}
            </div>
          )}
        </div>
      </div>
    ),
    { ...size },
  );
}
