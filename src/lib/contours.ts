// Deterministic topographic contour rings, seeded from a string (a book's
// title), so each title gets its own "terrain" on its cover and it never
// changes between renders. Pure function: safe on the server.

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export type ContourOptions = {
  width: number;
  height: number;
  rings?: number;
  /** 0..1 position of the summit */
  cx?: number;
  cy?: number;
  /** points per ring (smoothed by curves, so fewer still looks round) */
  steps?: number;
  /** decimal places in the path data */
  precision?: number;
};

/**
 * Returns SVG path strings for nested, irregular closed contours around a
 * summit, plus a second smaller summit so the field reads as terrain rather
 * than a target.
 */
export function contourPaths(seedText: string, opts: ContourOptions): string[] {
  const { width, height, rings = 11, steps = 72, precision = 1 } = opts;
  const rand = rng(hash(seedText));

  const peaks = [
    {
      x: (opts.cx ?? 0.3 + rand() * 0.45) * width,
      y: (opts.cy ?? 0.35 + rand() * 0.35) * height,
      scale: 1,
      rings,
    },
    {
      x: (0.15 + rand() * 0.7) * width,
      y: (0.1 + rand() * 0.8) * height,
      scale: 0.45,
      rings: Math.max(3, Math.round(rings * 0.4)),
    },
  ];

  // Harmonics shared by every ring of a peak keep the rings nested.
  const paths: string[] = [];
  for (const peak of peaks) {
    const harmonics = Array.from({ length: 4 }, (_, k) => ({
      amp: (0.05 + rand() * 0.11) / (k + 1),
      freq: k + 2,
      phase: rand() * Math.PI * 2,
    }));
    const stretch = 0.75 + rand() * 0.5;
    const maxR = Math.max(width, height) * 0.62 * peak.scale;

    for (let r = 1; r <= peak.rings; r++) {
      const radius = (r / peak.rings) * maxR;
      const pts: [number, number][] = [];
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        let wobble = 1;
        for (const h of harmonics) {
          // outer rings wobble more, like real terrain flattening out
          wobble += h.amp * (0.6 + r / peak.rings) * Math.sin(h.freq * a + h.phase);
        }
        pts.push([
          peak.x + Math.cos(a) * radius * wobble * stretch,
          peak.y + Math.sin(a) * radius * wobble,
        ]);
      }
      paths.push(smoothClosedPath(pts, precision));
    }
  }
  return paths;
}

// Catmull-Rom through the points, as cubic Béziers.
function smoothClosedPath(pts: [number, number][], precision: number): string {
  const n = pts.length;
  const f = (v: number) => v.toFixed(precision);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}
