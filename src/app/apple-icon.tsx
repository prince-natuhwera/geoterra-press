import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#7a4a2c" }}>
        <svg width="180" height="180" viewBox="0 0 32 32" fill="none">
          <path d="M6.5 22.5c1.2-6.8 5.2-12.6 10.4-12.6 4.6 0 8.6 4.3 8.6 9.4 0 2.2-.5 3.2-.9 4" stroke="#f7f3ec" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M11 23c.8-4.4 3.3-8 6.4-8 2.7 0 4.8 2.5 4.8 5.6 0 1.1-.2 1.8-.4 2.4" stroke="#f7f3ec" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M15.4 23c.4-2 1.3-3.4 2.5-3.4 1.1 0 1.8 1 1.8 2.4" stroke="#f7f3ec" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
