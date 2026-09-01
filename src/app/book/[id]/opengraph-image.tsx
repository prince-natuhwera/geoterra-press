import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: ebook } = await supabase
    .from("ebooks")
    .select("title, author, price, cover_url")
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
          background: "linear-gradient(135deg, #f0f9ff 0%, #eef2ff 50%, #faf5ff 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {ebook?.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse (satori) requires a plain <img>, not next/image
          <img
            src={ebook.cover_url}
            alt=""
            width={340}
            height={453}
            style={{ borderRadius: 20, objectFit: "cover", boxShadow: "0 20px 60px rgba(15,23,42,0.2)" }}
          />
        ) : (
          <div
            style={{
              display: "flex",
              width: 340,
              height: 453,
              borderRadius: 20,
              background: "linear-gradient(135deg, #22d3ee, #8b5cf6)",
            }}
          />
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#0ea5e9", marginBottom: 16 }}>
            GEOTERRA PRESS
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 56,
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: -1,
              lineHeight: 1.1,
            }}
          >
            {ebook?.title ?? "GeoTerra Press"}
          </div>
          {ebook?.author && (
            <div style={{ display: "flex", marginTop: 20, fontSize: 30, color: "#64748b" }}>
              by {ebook.author}
            </div>
          )}
          {ebook?.price != null && (
            <div style={{ display: "flex", marginTop: 32, fontSize: 40, fontWeight: 800, color: "#0f172a" }}>
              {formatPrice(ebook.price)}
            </div>
          )}
        </div>
      </div>
    ),
    { ...size },
  );
}
