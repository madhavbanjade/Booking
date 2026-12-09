import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Production: the browser calls /api/* on this app's own domain, so the login cookie is first-party (no custom domain needed).
  async rewrites() {
    return process.env.API_URL ? [{ source: "/api/:path*", destination: `${process.env.API_URL.replace(/\/+$/, "")}/:path*` }] : [];
  },
  experimental: {
    globalNotFound: true, // app/global-not-found.tsx: branded 404 with a real 404 status
  },
  turbopack: {
    root: path.join(__dirname, ".."), // repo root, so shared/tokens.css (one token file for website and admin) can be imported
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
