import path from "node:path";
import type { NextConfig } from "next";
import { staticSecurityHeaders } from "../shared/src/server/security";

const nextConfig: NextConfig = {
  // Pages must render per request so every response gets a fresh CSP nonce
  // (see src/proxy.ts); static prerendering would ship nonce-less scripts.
  cacheComponents: false,
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ["@edutech/shared"],
  turbopack: {
    root: path.resolve(process.cwd(), ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // Course thumbnails are up to 2 MB (+ multipart overhead).
    serverActions: { bodySizeLimit: "3mb" },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [...staticSecurityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
