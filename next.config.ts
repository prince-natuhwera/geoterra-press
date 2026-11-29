import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Next's hydration/RSC inline scripts and JSON-LD blocks need
              // 'unsafe-inline' — a nonce-based policy would need per-request
              // wiring through the proxy, out of scope for this pass.
              // React needs eval() in development only (dev call stacks).
              `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https://acpvctyzhlvodjghtiyw.supabase.co",
              "font-src 'self' data:",
              // The admin uploads book files from the browser straight to
              // Supabase Storage (signed upload URLs); PesaPal stays server-side.
              "connect-src 'self' https://acpvctyzhlvodjghtiyw.supabase.co",
              "form-action 'self'",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "object-src 'none'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.geoterrapress.com" }],
        destination: "https://geoterrapress.com/:path*",
        permanent: true,
      },
    ];
  },
  experimental: {
    serverActions: {
      // Book files no longer pass through server actions (they upload from
      // the browser to storage), so form posts are small text.
      bodySizeLimit: "2mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "acpvctyzhlvodjghtiyw.supabase.co",
        pathname: "/storage/v1/object/public/covers/**",
      },
    ],
  },
};

export default nextConfig;
