import type { NextRequest } from "next/server";
import { contourPaths } from "@/lib/contours";

/**
 * The contour linework on a drawn book cover, as a cacheable SVG file:
 * /art/contours.svg?t=<title>&c=<hex colour>
 *
 * Covers used to inline these paths, which put ~90 KB per cover into every
 * page (HTML plus the React payload). The art is deterministic from the
 * title, so it is cached for a year and fetched once per book per visitor.
 */
export function GET(request: NextRequest) {
  const title = (request.nextUrl.searchParams.get("t") ?? "GeoTerra Press").slice(0, 200);
  const colour = request.nextUrl.searchParams.get("c") ?? "";
  const stroke = /^[0-9a-f]{6}$/i.test(colour) ? `#${colour}` : "#a3825f";

  const paths = contourPaths(title, { width: 200, height: 300, rings: 12 })
    .map((d) => `<path d="${d}"/>`)
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="${stroke}" stroke-width="0.7">${paths}</g></svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
