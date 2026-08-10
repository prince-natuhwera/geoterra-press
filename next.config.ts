import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Default is 1MB — a cover image + preview PDF + full ebook PDF in one
      // admin form submission routinely exceeds that.
      bodySizeLimit: "50mb",
    },
  },
};

export default nextConfig;
