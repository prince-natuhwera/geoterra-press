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
              // Contact form posts client-side to Web3Forms; everything else
              // (Supabase, PesaPal) is called server-side, not from the browser.
              "connect-src 'self' https://api.web3forms.com",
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
      // Default is 1MB — a cover image + preview PDF + full ebook PDF in one
      // admin form submission routinely exceeds that.
      bodySizeLimit: "50mb",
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
