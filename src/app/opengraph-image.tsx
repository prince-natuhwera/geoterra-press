import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f0f9ff 0%, #eef2ff 50%, #faf5ff 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 96,
            height: 96,
            borderRadius: 24,
            marginBottom: 32,
            background: "linear-gradient(135deg, #22d3ee, #8b5cf6)",
            color: "white",
            fontSize: 48,
            fontWeight: 800,
          }}
        >
          G
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 72,
            fontWeight: 800,
            color: "#0f172a",
            letterSpacing: -1,
          }}
        >
          GeoTerra Press
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 20,
            fontSize: 32,
            color: "#64748b",
          }}
        >
          Practical ebooks for the geospatial mind
        </div>
      </div>
    ),
    { ...size },
  );
}
