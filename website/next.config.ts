import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
