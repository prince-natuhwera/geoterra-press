import { ImageResponse } from "next/og";
import { contourPaths } from "@/lib/contours";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "GeoTerra Press: GIS and geospatial ebooks";

export default function Image() {
  const paths = contourPaths("GeoTerra Press", { width: 520, height: 630, rings: 14, cx: 0.55, cy: 0.5 });
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#f7f3ec",
          color: "#2a2622",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px", flex: 1 }}>
          <div style={{ display: "flex", fontSize: 26, color: "#665e55" }}>GeoTerra Press</div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 68, lineHeight: 1.05, letterSpacing: -2 }}>
            GIS and geospatial ebooks for working analysts
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 28, color: "#7a4a2c" }}>
            Free sample of every title · PDF download
          </div>
        </div>
        <div style={{ display: "flex", width: 520, height: 630, background: "#2a2622" }}>
          <svg width="520" height="630" viewBox="0 0 520 630">
            {paths.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#a07c62" strokeWidth="1.4" opacity="0.7" />
            ))}
          </svg>
        </div>
      </div>
    ),
    { ...size },
  );
}
